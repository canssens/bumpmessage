"use strict";

const MAX_CHARACTERS = 50;
const QUICK_MESSAGES = [
  "I love you!", "Miss you!", "You're the best!", "Marry me?", "Big hug!",
  "Amazing!", "Incredible!", "Awesome!", "Congratulations!", "Happy Birthday!",
  "Let's go!", "You got this!", "Never give up!", "Well done!", "Go for it!",
  "Hello!", "Thank you!", "I agree!", "OMG!", "Wow!", "5 min left", "1 min left"
];

const picker = document.getElementById("picker");
const categories = document.getElementById("emoji-categories");
const smileyTab = document.getElementById("smiley-tab");
const textTab = document.getElementById("text-tab");
const smileyPanel = document.getElementById("smiley-panel");
const textPanel = document.getElementById("text-panel");
const form = document.getElementById("message-form");
const input = document.getElementById("message-input");
const counter = document.getElementById("character-count");
const error = document.getElementById("message-error");
const quickMessageGrid = document.getElementById("quick-message-grid");
const displayView = document.getElementById("display-view");
const stage = document.getElementById("display-stage");
const message = document.getElementById("display-message");
const backButton = document.getElementById("back-button");

const segmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter("en", { granularity: "grapheme" })
  : null;

let activeMode = "smiley";
let sourceScroll = 0;
let returnFocus = null;
let composing = false;
let fitFrame = 0;

function characters(value) {
  return segmenter
    ? Array.from(segmenter.segment(value), ({ segment }) => segment)
    : Array.from(value);
}

function pickerState(mode) {
  return { bumpMessage: true, view: "picker", mode };
}

function selectMode(mode, updateHistory = true) {
  activeMode = mode === "text" ? "text" : "smiley";
  const isText = activeMode === "text";
  smileyTab.setAttribute("aria-selected", String(!isText));
  textTab.setAttribute("aria-selected", String(isText));
  smileyTab.tabIndex = isText ? -1 : 0;
  textTab.tabIndex = isText ? 0 : -1;
  smileyPanel.hidden = isText;
  textPanel.hidden = !isText;

  if (updateHistory) history.replaceState(pickerState(activeMode), "");
}

function createEmojiImage(emoji) {
  const image = document.createElement("img");
  image.className = "emoji-artwork";
  image.src = emojiAssetPath(emoji);
  image.alt = "";
  image.width = 128;
  image.height = 128;
  image.draggable = false;
  return image;
}

function renderEmojis() {
  for (const [index, category] of emojiCategories.entries()) {
    const section = document.createElement("section");
    section.className = "emoji-category";
    const title = document.createElement("h2");
    title.id = "category-" + index;
    title.textContent = category.name;
    section.setAttribute("aria-labelledby", title.id);
    section.append(title);

    const grid = document.createElement("div");
    grid.className = "emoji-grid";
    for (const [emoji, label] of category.emojis) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "emoji-button";
      button.append(createEmojiImage(emoji));
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => openDisplay("smiley", emoji, label));
      grid.append(button);
    }
    section.append(grid);
    categories.append(section);
  }
}

function renderQuickMessages() {
  for (const value of QUICK_MESSAGES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quick-message-button";
    button.textContent = value;
    button.addEventListener("click", () => {
      clearError();
      openDisplay("text", value, "", button);
    });
    quickMessageGrid.append(button);
  }
}

function clearError() {
  error.textContent = "";
  input.removeAttribute("aria-invalid");
}

function updateCounter() {
  const parts = characters(input.value);
  if (parts.length > MAX_CHARACTERS) {
    input.value = parts.slice(0, MAX_CHARACTERS).join("");
  }
  counter.textContent = Math.min(parts.length, MAX_CHARACTERS) + " / " + MAX_CHARACTERS;
}

function fitMessage() {
  if (displayView.hidden) return;
  // SVGs already scale to the stage using object-fit, independently of font sizing.
  if (message.classList.contains("is-emoji")) return;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (width <= 0 || height <= 0) return;

  // Find the largest font size that fits without splitting any word.
  let low = 1;
  let high = height;
  while (low < high) {
    const candidate = Math.ceil((low + high) / 2);
    message.style.fontSize = candidate + "px";
    if (message.scrollWidth <= width && message.scrollHeight <= height) {
      low = candidate;
    } else {
      high = candidate - 1;
    }
  }
  message.style.fontSize = low + "px";
}

function scheduleFit() {
  cancelAnimationFrame(fitFrame);
  fitFrame = requestAnimationFrame(fitMessage);
}

function showDisplay(state, focus = true) {
  picker.hidden = true;
  displayView.hidden = false;
  message.classList.toggle("is-emoji", state.mode === "smiley");
  if (state.mode === "smiley") {
    message.style.fontSize = "";
    message.replaceChildren(createEmojiImage(state.value));
    message.setAttribute("role", "img");
    message.setAttribute("aria-label", state.label);
  } else {
    // Keep words intact while preserving spaces and user-entered line breaks.
    message.replaceChildren(...state.value.split(/(\s+)/u).map((part, index) => {
      if (index % 2 === 1) return document.createTextNode(part);
      const word = document.createElement("span");
      word.className = "display-word";
      word.textContent = part;
      return word;
    }));
    message.removeAttribute("role");
    message.removeAttribute("aria-label");
  }
  scheduleFit();
  if (focus) backButton.focus({ preventScroll: true });
}

function openDisplay(mode, value, label = "", source = document.activeElement) {
  sourceScroll = window.scrollY;
  returnFocus = source;
  const state = { bumpMessage: true, view: "display", mode, value, label };
  if (mode === "text") state.draft = input.value;
  history.pushState(state, "");
  showDisplay(state);
}

function showPicker(mode, restore = true) {
  displayView.hidden = true;
  picker.hidden = false;
  selectMode(mode, false);
  if (restore) {
    if (returnFocus && picker.contains(returnFocus)) {
      returnFocus.focus({ preventScroll: true });
    } else {
      (mode === "text" ? input : smileyTab).focus({ preventScroll: true });
    }
    window.scrollTo(0, sourceScroll);
  }
}

function goBack() {
  if (!displayView.hidden) history.back();
}

renderEmojis();
renderQuickMessages();

smileyTab.addEventListener("click", () => selectMode("smiley"));
textTab.addEventListener("click", () => selectMode("text"));
for (const tab of [smileyTab, textTab]) {
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const mode = event.key === "Home" ? "smiley"
      : event.key === "End" ? "text"
      : activeMode === "smiley" ? "text" : "smiley";
    selectMode(mode);
    (mode === "text" ? textTab : smileyTab).focus();
  });
}

input.addEventListener("input", () => {
  clearError();
  if (!composing) updateCounter();
});
input.addEventListener("compositionstart", () => { composing = true; });
input.addEventListener("compositionend", () => {
  composing = false;
  updateCounter();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  updateCounter();
  const value = input.value.trim();
  if (!value) {
    error.textContent = "Enter a message first.";
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  clearError();
  openDisplay("text", value);
});

backButton.addEventListener("click", goBack);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !displayView.hidden) goBack();
});
window.addEventListener("popstate", ({ state }) => {
  if (state?.bumpMessage && state.view === "display") {
    showDisplay(state);
  } else if (state?.bumpMessage) {
    showPicker(state.mode);
  }
});
window.addEventListener("resize", scheduleFit);
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(scheduleFit);
  observer.observe(stage);
}

// Keep the initial picker state in browser history so the display has a Back entry.
const initialState = history.state;
if (initialState?.bumpMessage && initialState.view === "display") {
  selectMode(initialState.mode, false);
  if (activeMode === "text") {
    input.value = initialState.draft ?? initialState.value;
    updateCounter();
  }
  showDisplay(initialState, false);
} else {
  selectMode(initialState?.mode || "smiley");
}

if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("BumpMessage offline installation is unavailable:", err);
    });
  });
}
