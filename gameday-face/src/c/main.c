// Game Day face: the time on top, then one or two game cards in the teams' own colors, with the
// score and the inning/period/quarter. The top card is the highest-ranked game (the phone side
// applies your priority order). Everything is drawn in one canvas update proc.

#include <pebble.h>

#define MAX_SLOTS 2
#define TEXT_LEN 32

typedef struct {
  char label[TEXT_LEN];
  bool live;
  bool dark_text;
  int color;  // 0xRRGGBB
  char score[TEXT_LEN];
  char status[TEXT_LEN];
} Game;

static Window *s_window;
static Layer *s_canvas;
static char s_time[8];
static Game s_games[MAX_SLOTS];
static Game s_pending[MAX_SLOTS];
static int s_count = 0;
static bool s_have_data = false;
static char s_problem[96];     // why scores aren't loading, from the phone
static bool s_phone_silent = false;  // nothing at all from the phone yet
static AppTimer *s_silence_timer;

static GColor card_color(const Game *game) {
#ifdef PBL_COLOR
  return GColorFromHEX(game->color);
#else
  (void)game;
  return GColorBlack;
#endif
}

static GColor card_text(const Game *game) {
#ifdef PBL_COLOR
  return game->dark_text ? GColorBlack : GColorWhite;
#else
  (void)game;
  return GColorWhite;
#endif
}

static void draw_text(GContext *ctx, const char *text, const char *font, GRect box, GColor color) {
  graphics_context_set_text_color(ctx, color);
  graphics_draw_text(ctx, text, fonts_get_system_font(font), box, GTextOverflowModeTrailingEllipsis,
                     GTextAlignmentCenter, NULL);
}

static void draw_card(GContext *ctx, GRect card, const Game *game) {
  int inset = PBL_IF_ROUND_ELSE(14, 4);
  graphics_context_set_fill_color(ctx, card_color(game));
  graphics_fill_rect(ctx, card, PBL_IF_ROUND_ELSE(0, 6), GCornersAll);
#ifndef PBL_COLOR
  graphics_context_set_stroke_color(ctx, GColorWhite);
  graphics_draw_round_rect(ctx, card, 6);
#endif
  GColor fg = card_text(game);

  GRect inner = grect_inset(card, GEdgeInsets(2, inset));
  int h = inner.size.h;

  // Team label, with a dot when the game is live.
  static char label[TEXT_LEN + 8];
  snprintf(label, sizeof(label), game->live ? "%s - LIVE" : "%s", game->label);
  draw_text(ctx, label, FONT_KEY_GOTHIC_14_BOLD,
            GRect(inner.origin.x, inner.origin.y, inner.size.w, 16), fg);

  int score_y = inner.origin.y + (h > 60 ? 16 : 12);
  draw_text(ctx, game->score, h > 60 ? FONT_KEY_GOTHIC_28_BOLD : FONT_KEY_GOTHIC_24_BOLD,
            GRect(inner.origin.x, score_y, inner.size.w, 30), fg);

  draw_text(ctx, game->status, FONT_KEY_GOTHIC_18,
            GRect(inner.origin.x, inner.origin.y + h - 22, inner.size.w, 20), fg);
}

static void canvas_update(Layer *layer, GContext *ctx) {
  GRect bounds = layer_get_unobstructed_bounds(layer);
  graphics_context_set_fill_color(ctx, GColorBlack);
  graphics_fill_rect(ctx, layer_get_bounds(layer), 0, GCornerNone);

  int top = PBL_IF_ROUND_ELSE(bounds.size.h / 10, 0);
  int time_h = 44;
  draw_text(ctx, s_time, FONT_KEY_LECO_36_BOLD_NUMBERS,
            GRect(0, top, bounds.size.w, time_h), GColorWhite);

  int area_top = top + time_h + 4;
  int area_bottom = bounds.size.h - PBL_IF_ROUND_ELSE(bounds.size.h / 10, 4);
  int side = PBL_IF_ROUND_ELSE(bounds.size.w / 12, 4);

  if (s_count == 0) {
    const char *msg = s_problem[0] ? s_problem
                    : s_have_data ? "No game today"
                    : s_phone_silent ? "No reply from your phone. Is the Pebble app open and connected?"
                    : "Loading scores...";
    const char *font = (s_problem[0] || s_phone_silent) ? FONT_KEY_GOTHIC_18 : FONT_KEY_GOTHIC_24;
    draw_text(ctx, msg, font,
              GRect(side, area_top + 6, bounds.size.w - 2 * side, area_bottom - area_top - 6),
              PBL_IF_COLOR_ELSE(GColorLightGray, GColorWhite));
    return;
  }

  int gap = 4;
  int card_h = (area_bottom - area_top - gap * (s_count - 1)) / s_count;
  for (int i = 0; i < s_count; i++) {
    GRect card = GRect(side, area_top + i * (card_h + gap), bounds.size.w - 2 * side, card_h);
    draw_card(ctx, card, &s_games[i]);
  }
}

static void update_time(struct tm *now) {
  strftime(s_time, sizeof(s_time), clock_is_24h_style() ? "%H:%M" : "%l:%M", now);
  // Drop the leading space %l leaves on single-digit hours.
  if (s_time[0] == ' ') memmove(s_time, s_time + 1, strlen(s_time));
  layer_mark_dirty(s_canvas);
}

static void tick_handler(struct tm *now, TimeUnits changed) {
  (void)changed;
  update_time(now);
}

// Three quick pulses: a followed team just scored.
static const uint32_t SCORE_PULSES[] = { 90, 90, 90, 90, 90 };

static void inbox_received(DictionaryIterator *iter, void *context) {
  (void)context;
  s_phone_silent = false;
  if (s_silence_timer) { app_timer_cancel(s_silence_timer); s_silence_timer = NULL; }
  Tuple *problem_t = dict_find(iter, MESSAGE_KEY_problem);
  if (problem_t) {
    strncpy(s_problem, problem_t->value->cstring, sizeof(s_problem) - 1);
    layer_mark_dirty(s_canvas);
  }
  if (dict_find(iter, MESSAGE_KEY_scored)) {
    vibes_enqueue_custom_pattern((VibePattern){ .durations = SCORE_PULSES,
                                                .num_segments = ARRAY_LENGTH(SCORE_PULSES) });
  }
  Tuple *slot_t = dict_find(iter, MESSAGE_KEY_slot);
  if (slot_t) {
    int slot = slot_t->value->int32;
    if (slot < 0 || slot >= MAX_SLOTS) return;
    Game *game = &s_pending[slot];
    Tuple *t;
    if ((t = dict_find(iter, MESSAGE_KEY_label))) strncpy(game->label, t->value->cstring, TEXT_LEN - 1);
    if ((t = dict_find(iter, MESSAGE_KEY_live))) game->live = t->value->int32 != 0;
    if ((t = dict_find(iter, MESSAGE_KEY_color))) game->color = t->value->int32;
    if ((t = dict_find(iter, MESSAGE_KEY_dark))) game->dark_text = t->value->int32 != 0;
    if ((t = dict_find(iter, MESSAGE_KEY_score))) strncpy(game->score, t->value->cstring, TEXT_LEN - 1);
    if ((t = dict_find(iter, MESSAGE_KEY_status))) strncpy(game->status, t->value->cstring, TEXT_LEN - 1);
  }

  Tuple *count_t = dict_find(iter, MESSAGE_KEY_count);
  if (count_t) {
    int count = count_t->value->int32;
    s_count = count < 0 ? 0 : (count > MAX_SLOTS ? MAX_SLOTS : count);
    memcpy(s_games, s_pending, sizeof(s_games));
    s_have_data = true;
    // Buzz when the top card becomes a live game: first pitch, or a higher-priority team taking over.
    static char s_top_live[TEXT_LEN];
    bool top_live = s_count > 0 && s_games[0].live;
    if (top_live && strcmp(s_top_live, s_games[0].label) != 0) vibes_short_pulse();
    strncpy(s_top_live, top_live ? s_games[0].label : "", TEXT_LEN - 1);
    layer_mark_dirty(s_canvas);
  }
}

static void silence_timeout(void *data) {
  (void)data;
  s_silence_timer = NULL;
  s_phone_silent = true;
  layer_mark_dirty(s_canvas);
}

static void window_load(Window *window) {
  Layer *root = window_get_root_layer(window);
  s_canvas = layer_create(layer_get_bounds(root));
  layer_set_update_proc(s_canvas, canvas_update);
  layer_add_child(root, s_canvas);
}

static void window_unload(Window *window) {
  (void)window;
  layer_destroy(s_canvas);
}

static void init(void) {
  memset(s_games, 0, sizeof(s_games));
  memset(s_pending, 0, sizeof(s_pending));
  s_window = window_create();
  window_set_window_handlers(s_window, (WindowHandlers){ .load = window_load, .unload = window_unload });
  window_stack_push(s_window, true);

  time_t t = time(NULL);
  update_time(localtime(&t));
  tick_timer_service_subscribe(MINUTE_UNIT, tick_handler);

  app_message_register_inbox_received(inbox_received);
  s_silence_timer = app_timer_register(45000, silence_timeout, NULL);
  app_message_open(256, 64);
}

static void deinit(void) {
  tick_timer_service_unsubscribe();
  window_destroy(s_window);
}

int main(void) {
  init();
  app_event_loop();
  deinit();
}
