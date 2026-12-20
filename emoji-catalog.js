"use strict";

// The picker and offline cache use the same local emoji catalog.
const emojiCategories = [
  {
    name: "Feelings",
    emojis: [
      ["😀", "Grinning face"], ["😃", "Very happy"], ["😄", "Happy"], ["😁", "Beaming"],
      ["😂", "Laughing with tears"], ["🤣", "Rolling on the floor laughing"], ["😊", "Smiling"],
      ["🥰", "Feeling loved"], ["😍", "Heart eyes"], ["😘", "Blowing a kiss"], ["😎", "Cool"],
      ["😉", "Winking"], ["😜", "Playful"], ["🤪", "Silly"], ["😇", "Innocent"],
      ["😢", "Sad"], ["😭", "Crying"], ["🥺", "Pleading"], ["😞", "Disappointed"],
      ["😴", "Sleepy"], ["😡", "Very angry"], ["😠", "Angry"], ["🤬", "Swearing"],
      ["😤", "Frustrated"], ["😱", "Screaming"], ["😮", "Surprised"], ["😳", "Embarrassed"],
      ["😬", "Grimacing"], ["🙄", "Rolling eyes"], ["🤔", "Thinking"], ["🤯", "Mind blown"],
      ["🤢", "Nauseated"], ["🤮", "Vomiting"], ["😷", "Sick"], ["🤡", "Clown"],
      ["💩", "Pile of poo"]
    ]
  },
  {
    name: "Reactions",
    emojis: [
      ["👍", "Thumbs up"], ["👎", "Thumbs down"], ["👋", "Waving"], ["👏", "Clapping"],
      ["🙌", "Raised hands"], ["🙏", "Thank you"], ["✌️", "Peace"], ["🤞", "Fingers crossed"],
      ["👌", "OK"], ["🤝", "Handshake"], ["🤷", "Shrug"], ["🤦", "Facepalm"],
      ["💪", "Strong"], ["👀", "Eyes"], ["🫶", "Heart hands"]
    ]
  },
  {
    name: "Celebration",
    emojis: [
      ["🥳", "Party face"], ["🎉", "Party popper"], ["🎊", "Confetti"], ["🎆", "Fireworks"],
      ["🎇", "Sparkler"], ["🎈", "Balloon"], ["🎂", "Birthday cake"], ["🎁", "Gift"],
      ["🏆", "Trophy"], ["🥇", "Gold medal"], ["🍾", "Celebration bottle"], ["✨", "Sparkles"]
    ]
  },
  {
    name: "Symbols",
    emojis: [
      ["❤️", "Red heart"], ["💔", "Broken heart"], ["💕", "Two hearts"], ["💖", "Sparkling heart"],
      ["🔥", "Fire"], ["⭐", "Star"], ["💯", "One hundred"], ["✅", "Check mark"],
      ["❌", "Cross mark"], ["⚠️", "Warning"], ["🛑", "Stop"], ["❗", "Exclamation mark"],
      ["❓", "Question mark"]
    ]
  }
];

function emojiAssetPath(emoji) {
  const code = Array.from(emoji)
    .filter(character => character !== "\uFE0F" && character !== "\uFE0E")
    .map(character => character.codePointAt(0).toString(16))
    .join("-");
  return "./emojis/" + code + ".svg";
}
