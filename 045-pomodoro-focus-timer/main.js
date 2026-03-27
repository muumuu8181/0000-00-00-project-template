/* Obsidian Pomodoro Timer */
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => PomodoroPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// src/timer.ts
var PomodoroTimer = class {
  constructor(defaultFocusMinutes = 25) {
    __publicField(this, "timeLeft");
    __publicField(this, "duration");
    __publicField(this, "state");
    __publicField(this, "isRunning");
    __publicField(this, "timerId", null);
    __publicField(this, "onTick", null);
    __publicField(this, "onComplete", null);
    this.duration = defaultFocusMinutes * 60 * 1e3;
    this.timeLeft = this.duration;
    this.state = "FOCUS";
    this.isRunning = false;
  }
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.timerId = setInterval(() => {
      this.tick();
    }, 1e3);
  }
  pause() {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
  reset() {
    this.pause();
    this.timeLeft = this.duration;
    if (this.onTick) this.onTick(this.timeLeft);
  }
  setDuration(minutes) {
    this.duration = minutes * 60 * 1e3;
    this.timeLeft = this.duration;
  }
  setState(state) {
    this.state = state;
  }
  getState() {
    return this.state;
  }
  getTimeLeft() {
    return this.timeLeft;
  }
  getIsRunning() {
    return this.isRunning;
  }
  tick() {
    this.timeLeft -= 1e3;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.pause();
      if (this.onComplete) this.onComplete();
    }
    if (this.onTick) this.onTick(this.timeLeft);
  }
};

// src/store.ts
var import_moment = __toESM(require("moment"));
var StreakTracker = class {
  constructor(initialSessions = []) {
    __publicField(this, "sessions", []);
    this.sessions = initialSessions;
  }
  addSession(session) {
    this.sessions.push(session);
  }
  getSessions() {
    return this.sessions;
  }
  calculateStreak() {
    const focusSessions = this.sessions.filter((s) => s.type === "FOCUS");
    if (focusSessions.length === 0) return 0;
    const distinctDates = /* @__PURE__ */ new Set();
    focusSessions.forEach((s) => {
      distinctDates.add((0, import_moment.default)(s.startTime).format("YYYY-MM-DD"));
    });
    const sortedDates = Array.from(distinctDates).sort().reverse();
    if (sortedDates.length === 0) return 0;
    const today = (0, import_moment.default)().format("YYYY-MM-DD");
    const yesterday = (0, import_moment.default)().subtract(1, "days").format("YYYY-MM-DD");
    const mostRecentDate = sortedDates[0];
    if (mostRecentDate !== today && mostRecentDate !== yesterday) {
      return 0;
    }
    let streak = 1;
    let lastDate = (0, import_moment.default)(mostRecentDate);
    for (let i = 1; i < sortedDates.length; i++) {
      const currentDate = (0, import_moment.default)(sortedDates[i]);
      if (lastDate.clone().subtract(1, "days").format("YYYY-MM-DD") === currentDate.format("YYYY-MM-DD")) {
        streak++;
        lastDate = currentDate;
      } else {
        break;
      }
    }
    return streak;
  }
};

// src/main.ts
var import_moment2 = __toESM(require("moment"));
var DEFAULT_DATA = {
  sessions: []
};
var PomodoroPlugin = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    __publicField(this, "timer");
    __publicField(this, "streakTracker");
    __publicField(this, "statusBarItem");
    __publicField(this, "data");
  }
  async onload() {
    console.log("Loading Pomodoro Timer Plugin");
    await this.loadSettings();
    this.timer = new PomodoroTimer();
    this.statusBarItem = this.addStatusBarItem();
    this.updateStatusBar();
    this.registerInterval(
      window.setInterval(() => {
      }, 1e3)
    );
    this.timer.onTick = (_timeLeft) => {
      this.updateStatusBar();
    };
    this.timer.onComplete = async () => {
      new import_obsidian.Notice("Pomodoro Timer Completed!");
      await this.logSession();
      if (this.timer.getState() === "FOCUS") {
        this.timer.setState("SHORT_BREAK");
        this.timer.setDuration(5);
        new import_obsidian.Notice("Time for a break!");
      } else {
        this.timer.setState("FOCUS");
        this.timer.setDuration(25);
        new import_obsidian.Notice("Back to work!");
      }
      this.updateStatusBar();
    };
    this.addCommand({
      id: "start-timer",
      name: "Start Timer",
      callback: () => {
        this.timer.start();
        this.updateStatusBar();
      }
    });
    this.addCommand({
      id: "pause-timer",
      name: "Pause Timer",
      callback: () => {
        this.timer.pause();
        this.updateStatusBar();
      }
    });
    this.addCommand({
      id: "reset-timer",
      name: "Reset Timer",
      callback: () => {
        this.timer.reset();
        this.updateStatusBar();
      }
    });
    this.statusBarItem.addClass("mod-clickable");
    this.statusBarItem.addEventListener("click", () => {
      if (this.timer.getIsRunning()) {
        this.timer.pause();
      } else {
        this.timer.start();
      }
      this.updateStatusBar();
    });
  }
  async onunload() {
    this.timer.pause();
    console.log("Unloading Pomodoro Timer Plugin");
  }
  updateStatusBar() {
    const minutes = Math.floor(this.timer.getTimeLeft() / 6e4);
    const seconds = Math.floor(this.timer.getTimeLeft() % 6e4 / 1e3);
    const timeString = `${minutes}:${seconds.toString().padStart(2, "0")}`;
    let icon = "\u{1F345}";
    if (this.timer.getState() === "SHORT_BREAK") icon = "\u2615";
    if (this.timer.getState() === "LONG_BREAK") icon = "\u{1F6CC}";
    const stateText = this.timer.getIsRunning() ? "" : " (Paused)";
    this.statusBarItem.setText(`${icon} ${timeString}${stateText}`);
  }
  async loadSettings() {
    this.data = Object.assign({}, DEFAULT_DATA, await this.loadData());
    this.streakTracker = new StreakTracker(this.data.sessions);
  }
  async saveSettings() {
    this.data.sessions = this.streakTracker.getSessions();
    await this.saveData(this.data);
  }
  async logSession() {
    const state = this.timer.getState();
    const duration = state === "FOCUS" ? 25 : state === "SHORT_BREAK" ? 5 : 15;
    const activeFile = this.app.workspace.getActiveFile();
    const contextPath = activeFile ? activeFile.path : "No active file";
    const log = {
      startTime: Date.now() - duration * 60 * 1e3,
      endTime: Date.now(),
      duration,
      context: contextPath,
      type: state
    };
    this.streakTracker.addSession(log);
    await this.saveSettings();
    const dateStr = (0, import_moment2.default)().format("YYYY-MM-DD");
    const fileName = `${dateStr}.md`;
    let file = this.app.vault.getAbstractFileByPath(fileName);
    if (!file && this.app.vault.getAbstractFileByPath(`Daily Notes/${fileName}`)) {
      file = this.app.vault.getAbstractFileByPath(`Daily Notes/${fileName}`);
    }
    if (file instanceof import_obsidian.TFile) {
      const link = activeFile ? `[[${activeFile.basename}]]` : "No context";
      const logLine = `
- [x] ${(0, import_moment2.default)().format("HH:mm")} **${state}** (${duration}m) - ${link}`;
      await this.app.vault.append(file, logLine);
      new import_obsidian.Notice(`Logged to ${file.basename}`);
    } else {
      console.log("Daily note not found, skipping file log");
    }
    const streak = this.streakTracker.calculateStreak();
    if (state === "FOCUS") {
      new import_obsidian.Notice(`Current Focus Streak: ${streak} days`);
    }
  }
};
