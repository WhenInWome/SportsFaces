// Game Day Scheduler, watch side.
//
// Books Pebble wakeups at your teams' game times. The phone sends the list (idx/when/label,
// then `commit`); this cancels the old wakeups, books the new ones plus a weekly refresh,
// shows what's booked and replies `booked`. When a wakeup fires, the app is launched with
// APP_LAUNCH_WAKEUP and the phone side takes it from there (opens Game Day).

#include <pebble.h>

#define MAX_GAMES 7
#define LABEL_LEN 40
#define COOKIE_GAME 1
#define COOKIE_REFRESH 2
#define REFRESH_AFTER (6 * 24 * 60 * 60)
#define NUDGE 90         // seconds to shift a wakeup that collides with another app's
#define MAX_NUDGES 5
#define PHONE_TIMEOUT_MS 45000

enum { REASON_USER = 0, REASON_GAME = 1, REASON_REFRESH = 2 };

typedef struct {
  time_t when;
  char label[LABEL_LEN];
} Planned;

static Window *s_window;
static TextLayer *s_title;
static TextLayer *s_body;
static char s_body_text[(LABEL_LEN + 2) * MAX_GAMES + 64];
static Planned s_plan[MAX_GAMES];
static int s_reason = REASON_USER;
static int s_hello_tries = 0;
static AppTimer *s_timeout;
static uint32_t s_last_key;

// ---------------------------------------------------------------- display

static void show(const char *title, const char *body) {
  text_layer_set_text(s_title, title);
  strncpy(s_body_text, body, sizeof(s_body_text) - 1);
  text_layer_set_text(s_body, s_body_text);
}

static void show_plan(int count, int booked) {
  if (count == 0) {
    show("Game Day", "None of your teams play in the next week.\n\nI'll check again in 6 days.");
    return;
  }
  s_body_text[0] = '\0';
  for (int i = 0; i < count && i < 5; i++) {
    strncat(s_body_text, s_plan[i].label, sizeof(s_body_text) - strlen(s_body_text) - 2);
    strncat(s_body_text, "\n", sizeof(s_body_text) - strlen(s_body_text) - 1);
  }
  if (booked < count) {
    char note[32];
    snprintf(note, sizeof(note), "(%d of %d booked)", booked, count);
    strncat(s_body_text, note, sizeof(s_body_text) - strlen(s_body_text) - 1);
  }
  text_layer_set_text(s_title, "Game Day: next up");
  text_layer_set_text(s_body, s_body_text);
}

// ---------------------------------------------------------------- wakeups

/** Book one wakeup, sliding it later if another app already has one within a minute. */
static bool book(time_t when, int32_t cookie) {
  for (int i = 0; i <= MAX_NUDGES; i++) {
    WakeupId id = wakeup_schedule(when + i * NUDGE, cookie, false);
    if (id >= 0) return true;
    if (id != E_RANGE) {
      APP_LOG(APP_LOG_LEVEL_WARNING, "wakeup_schedule failed: %d", (int)id);
      return false;
    }
  }
  return false;
}

static int book_all(int count) {
  wakeup_cancel_all();
  int booked = 0;
  for (int i = 0; i < count; i++) {
    if (book(s_plan[i].when, COOKIE_GAME)) booked++;
  }
  // Weekly refresh so a quiet week (or the off-season) still picks up new games.
  book(time(NULL) + REFRESH_AFTER, COOKIE_REFRESH);
  return booked;
}

// ---------------------------------------------------------------- phone messages

static void send_int(uint32_t key, int value) {
  DictionaryIterator *out;
  if (app_message_outbox_begin(&out) != APP_MSG_OK) return;
  dict_write_int32(out, key, value);
  s_last_key = key;
  app_message_outbox_send();
}

static void hello_timer(void *data);

static void send_hello(void) {
  s_hello_tries++;
  send_int(MESSAGE_KEY_hello, s_reason);
}

static void hello_timer(void *data) {
  (void)data;
  if (s_hello_tries < 5) send_hello();
}

static void outbox_failed(DictionaryIterator *iter, AppMessageResult reason, void *context) {
  (void)iter; (void)reason; (void)context;
  // The phone's JS may not be up yet when we start; try again shortly.
  if (s_last_key == MESSAGE_KEY_hello && s_hello_tries < 5) app_timer_register(1500, hello_timer, NULL);
}

static void phone_timeout(void *data) {
  (void)data;
  s_timeout = NULL;
  show("Game Day", "Can't reach your phone.\n\nExisting game alarms are kept.");
}

static void inbox_received(DictionaryIterator *iter, void *context) {
  (void)context;
  Tuple *t;
  if ((t = dict_find(iter, MESSAGE_KEY_idx))) {
    int idx = t->value->int32;
    if (idx >= 0 && idx < MAX_GAMES) {
      Planned *p = &s_plan[idx];
      if ((t = dict_find(iter, MESSAGE_KEY_when))) p->when = (time_t)t->value->int32;
      if ((t = dict_find(iter, MESSAGE_KEY_label))) strncpy(p->label, t->value->cstring, LABEL_LEN - 1);
    }
  }
  if ((t = dict_find(iter, MESSAGE_KEY_error))) {
    if (s_timeout) { app_timer_cancel(s_timeout); s_timeout = NULL; }
    show("Game Day", t->value->cstring);
  }
  if ((t = dict_find(iter, MESSAGE_KEY_commit))) {
    if (s_timeout) { app_timer_cancel(s_timeout); s_timeout = NULL; }
    int count = t->value->int32;
    if (count < 0) count = 0;
    if (count > MAX_GAMES) count = MAX_GAMES;
    int booked = book_all(count);
    show_plan(count, booked);
    send_int(MESSAGE_KEY_booked, booked);
  }
}

// ---------------------------------------------------------------- app lifecycle

static void wakeup_handler(WakeupId id, int32_t cookie) {
  (void)id;
  // Fired while the app was already open: treat it like a fresh wakeup launch.
  s_reason = cookie == COOKIE_REFRESH ? REASON_REFRESH : REASON_GAME;
  s_hello_tries = 0;
  send_hello();
}

static void window_load(Window *window) {
  Layer *root = window_get_root_layer(window);
  GRect b = layer_get_bounds(root);
  int inset = PBL_IF_ROUND_ELSE(b.size.w / 8, 6);
  int top = PBL_IF_ROUND_ELSE(b.size.h / 8, 4);

  s_title = text_layer_create(GRect(inset, top, b.size.w - 2 * inset, 26));
  text_layer_set_font(s_title, fonts_get_system_font(FONT_KEY_GOTHIC_18_BOLD));
  text_layer_set_text_alignment(s_title, PBL_IF_ROUND_ELSE(GTextAlignmentCenter, GTextAlignmentLeft));
  layer_add_child(root, text_layer_get_layer(s_title));

  s_body = text_layer_create(GRect(inset, top + 26, b.size.w - 2 * inset, b.size.h - top - 26));
  text_layer_set_font(s_body, fonts_get_system_font(FONT_KEY_GOTHIC_18));
  text_layer_set_text_alignment(s_body, PBL_IF_ROUND_ELSE(GTextAlignmentCenter, GTextAlignmentLeft));
  layer_add_child(root, text_layer_get_layer(s_body));

  if (s_reason == REASON_GAME) show("Game time!", "Opening Game Day...");
  else show("Game Day", "Checking the schedule...");
}

static void window_unload(Window *window) {
  (void)window;
  text_layer_destroy(s_title);
  text_layer_destroy(s_body);
}

int main(void) {
  memset(s_plan, 0, sizeof(s_plan));

  if (launch_reason() == APP_LAUNCH_WAKEUP) {
    WakeupId id;
    int32_t cookie = 0;
    wakeup_get_launch_event(&id, &cookie);
    s_reason = cookie == COOKIE_REFRESH ? REASON_REFRESH : REASON_GAME;
    if (s_reason == REASON_GAME) vibes_short_pulse();
  }
  wakeup_service_subscribe(wakeup_handler);

  s_window = window_create();
  window_set_window_handlers(s_window, (WindowHandlers){ .load = window_load, .unload = window_unload });
  window_stack_push(s_window, true);

  app_message_register_inbox_received(inbox_received);
  app_message_register_outbox_failed(outbox_failed);
  app_message_open(512, 64);

  send_hello();
  s_timeout = app_timer_register(PHONE_TIMEOUT_MS, phone_timeout, NULL);

  app_event_loop();
  window_destroy(s_window);
}
