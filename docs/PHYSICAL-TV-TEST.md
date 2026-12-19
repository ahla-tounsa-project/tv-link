# TV LINK — physical TV test checklist

Target test device: Téléfunken SWTV-22AE (Android 11 / Google TV)
Companion device: Android phone using a current browser
Build type: current Android TV WebView wrapper APK; the wrapper loads the hosted TV page and requires internet access.

## Before starting
- [ ] Confirm the TV and phone are connected to the same working internet connection.
- [ ] Install the latest TV LINK APK on the TV.
- [ ] Open TV LINK and confirm the TV home screen loads without clipping or unreadable text.
- [ ] Keep the phone ready with its camera/browser.

## Pairing and permissions
- [ ] Confirm the TV displays a fresh QR code.
- [ ] Scan the QR code with the phone.
- [ ] Confirm the phone requests pairing and does not control the TV before approval.
- [ ] Approve the phone on the TV.
- [ ] Confirm the phone remote becomes active and TV navigation responds.
- [ ] Try a second phone and confirm it cannot take control while the first phone is paired.

## TV navigation and first quiz
- [ ] Move across all four home tiles using the phone remote.
- [ ] Open the Games tile.
- [ ] Confirm the five-question quiz appears on the TV.
- [ ] Move through the four answer choices using all four directional buttons.
- [ ] Confirm left/right stay in the same row and up/down stay in the same column.
- [ ] Submit one correct answer and confirm feedback and score.
- [ ] Submit one incorrect answer and confirm feedback and score.
- [ ] Press Next before answering and confirm the quiz does not advance.
- [ ] Complete all five questions and confirm the final score is correct.
- [ ] Restart the quiz and confirm the score resets to zero.
- [ ] Press Home or Back and confirm the TV returns to the services hub.

## Session lifecycle
- [ ] End the session from the TV.
- [ ] Confirm the phone loses control.
- [ ] Confirm the TV creates or offers a fresh pairing session.
- [ ] Pair again and confirm control works after reconnecting.

## Record the result
- Test date:
- TV browser / WebView version:
- APK version or build:
- Pairing result:
- Navigation result:
- Quiz result:
- Reconnect result:
- Issues observed (include exact screen and action):

Do not mark the milestone physically tested until the checklist is completed on the actual TV. Do not publish a public release or change Firebase billing as part of this test.
