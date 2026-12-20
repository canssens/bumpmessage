# Product Specification — BumpMessage

**Status:** Initial draft for review  
**Product type:** Mobile-first web application  
**Interface language:** English

## 1. Product summary

BumpMessage is a deliberately simple web app for showing a short message on a phone screen so another person can read it from a distance. A user picks an emoji from a grid, enters a text message, or selects a ready-made phrase, then opens a high-visibility display view. A single Back action returns to the previous step so the user can choose another message or edit the text.

## 2. Goals

- Let a user show a clear visual message in a few taps.
- Make emoji and text large, readable, and high contrast on a phone.
- Keep the experience focused: two ways to create a message, one display view, and an obvious way back.
- Work in a modern mobile browser without requiring an account or a server-side service.

## 3. Out of scope for the first version

- Sending, sharing, or storing messages online.
- User accounts, analytics, or a backend.
- Images, voice, translation, custom fonts, or animated effects.

## 4. Target users and context

The app is for someone who needs to communicate a short, simple message face-to-face without speaking—for example, across a room or from several metres away. It should be usable one-handed on a phone, quickly, and without instructions.

## 5. Main user flows

### Choose an emoji

1. The user opens the app and sees two clearly labelled choices: **Smiley** and **Text**.
2. The user opens **Smiley** and sees a grid of selectable emoji.
3. The user taps an emoji.
4. The app opens the display view with that emoji centred and rendered as large as the screen allows.
5. The user taps **Back** to return to the emoji grid and choose another.

### Show a text message

1. The user opens **Text**.
2. The user enters a message in a text field or chooses a ready-made phrase below the form.
3. The user taps **OK** for custom text, or taps a phrase to display it immediately.
4. The app opens the display view with the message centred in a large, highly legible font.
5. The user taps **Back** to return to the text field; the previously entered message remains available for editing.

## 6. Screens and requirements

### 6.1 Home / mode selection

- Present two prominent, touch-friendly options: **Smiley** and **Text**.
- Keep the screen uncluttered and make the two options understandable without help text.
- The app name and a short purpose statement may be shown, but must not compete with the two actions.

### 6.2 Smiley picker

- Show a broad, fixed set of familiar emoji in a responsive grid, grouped into clear categories.
- Include feeling emojis such as very happy, happy, sad, angry, surprised, and vomiting/nauseated, as well as popular reaction and celebration emoji such as fireworks and party.
- Each emoji is a real button with a large tap target and an accessible name (for example, “Smiling face”).
- Selecting an emoji opens the display view immediately; no extra confirmation is needed.
- The picker remains available when the user returns from the display view.
- The Smiley picker and full-screen emoji display use local Noto Emoji SVGs for consistent, resolution-independent artwork across devices, including offline. Emojis entered into a text message use the device font.

### 6.3 Text entry

- Provide a clearly labelled text field and an **OK** button.
- Do not open the display view for an empty or whitespace-only message; show a concise prompt to enter text.
- Preserve the entered message when returning from the display view.
- Treat the entry as plain text and display it as text, never as interpreted HTML.
- The first version should support ordinary letters, punctuation, spaces, and emoji entered through the device keyboard.
- Limit messages to 50 characters. Show a character count while the user types and prevent submission beyond the limit.
- Offer 20 short, pre-written English phrases below the text form as large, accessible buttons in a responsive grid.
- Selecting a quick message opens the display view immediately, without requiring confirmation or changing the custom text draft.

### 6.4 Message display

- Use a distraction-free, full-viewport view with the selected emoji or text centred horizontally and vertically.
- Make the message the dominant element, with strong foreground/background contrast and no unnecessary controls.
- Scale the text to use the available screen space while preserving legibility and avoiding clipping. Long text may wrap between words, but words must remain intact, even if the font size needs to be reduced.
- Keep the **Back** control visible, clearly labelled, and easy to tap. It must not cover the message.
- The display should adapt to portrait and landscape layouts and to changes in viewport size.
- Do not require a network connection after the page has loaded to keep the current message visible.

## 7. Navigation and state

- Back from the display view returns to the exact source screen: emoji grid or text entry.
- For text, preserve the current value on return. For emoji, preserve the picker position where practical.
- The Back control must work with touch, keyboard activation, and assistive technology.
- The browser's own Back action should behave predictably and should not unexpectedly close the app or lose the message. The implementation should use a simple navigation/state model and avoid creating confusing duplicate history entries.
- If a user reloads the page while displaying a message, persistence is not required in the first version.

## 8. Visual design and accessibility

- Use **Simple.css** as the CSS library, with only small custom styles for the mobile layout, emoji grid, and display view.
- Use semantic HTML, visible focus states, and accessible names for interactive controls.
- Ensure buttons and inputs have comfortable touch targets on phones.
- Do not communicate selection or errors through colour alone.
- Respect the device's reduced-motion preference; the first version does not need animation.
- Use a clean, high-contrast light theme throughout the app. A theme switcher is not required for the MVP.

## 9. Technical direction

- Build as a responsive, mobile-first HTML/CSS/JavaScript Progressive Web App (PWA).
- Use Simple.css for baseline styling and minimal custom CSS for app-specific components.
- No frontend framework, backend, account system, or external data service is required for the MVP.
- Keep the emoji list local to the app so the picker does not depend on a remote API.
- Include the PWA manifest, app icons, and service worker needed for installation and offline launch.
- Offer a discreet Install app button in the header when a native installation mechanism or iOS installation instructions are available. Show no automatic installation dialog, and hide installation controls in installed app mode.
- When installed, launch in full-screen mode where the operating system and browser support it. In a regular browser tab, a large in-page display is sufficient; hiding browser chrome is not required.

## 10. MVP acceptance criteria

1. On a phone-sized viewport, the user can reach either mode from the initial screen.
2. The emoji picker presents a grid, and tapping an emoji opens a large, centred display of that emoji.
3. The text screen accepts a non-empty message; tapping **OK** opens a large, centred display of that message.
4. Empty or whitespace-only text does not open the display view and receives a clear prompt.
5. **Back** returns to the correct source screen and preserves the user's text entry.
6. Long text wraps between whole words and remains within the viewport rather than being clipped, including messages containing a single long word.
7. The main actions and controls are usable by touch and keyboard and have accessible labels.
8. The app's interface is in English, uses a light theme, and uses Simple.css with minimal custom styling.
9. Text input is limited to 50 characters and shows the remaining or used character count.
10. The app can be installed as a PWA and its core screens and local emoji picker work offline after installation.
11. An installed app launches in full-screen mode where supported; in a browser tab, the message uses a large in-page display.
12. The phone screen is not required to stay awake while a message is displayed.
13. All 20 quick messages can be opened in one tap, including offline; going back preserves any custom text draft.

## 11. Decisions for review

1. **Product name:** Confirmed — the product name is **BumpMessage**.
2. **Emoji scope:** Confirmed — include feeling emojis such as angry and vomiting/nauseated, plus popular reactions and celebrations such as fireworks and party; group them into categories.
3. **Text limit:** Confirmed — maximum 50 characters.
4. **Display theme:** Confirmed — light theme.
5. **Screen behaviour:** Confirmed — no need to prevent the phone from dimming.
6. **Installability:** Confirmed — PWA installation and offline launch are part of the MVP.
7. **Full-screen mode:** Confirmed — full-screen launch for the installed PWA where supported; a large in-page display is sufficient in a browser tab.

