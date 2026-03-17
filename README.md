# ⚔️ Mystic Chess

A magical chess variant with custom pieces and special abilities!

## 🎮 Features

- **Custom Pieces**: Wizard, Assassin, Guardian, Dragon, and Elemental Pawns
- **Special Abilities**: Each piece has unique powers
- **Power Surge**: Move any piece like a Queen once per game
- **Beautiful UI**: Glowing effects and smooth animations
- **Fully Playable**: Complete chess rules with check/checkmate detection
- **Mobile Friendly**: Responsive design for all devices

## 🚀 How to Run

### Method 1: Direct Open (Easiest)
1. Download all files to a folder
2. Double-click `index.html`
3. Start playing!

### Method 2: VS Code + Live Server
1. Open folder in VS Code
2. Install "Live Server" extension
3. Right-click `index.html` → "Open with Live Server"

### Method 3: Local Web Server
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js
npx serve
```
Then open: `http://localhost:8000`

## 📁 Project Structure

```
MysticChess/
├── index.html       # HTML structure
├── style.css        # CSS styling
├── game.js          # JavaScript logic
└── README.md        # Documentation
```

## 🎭 Custom Pieces

| Piece | Symbol | Movement | Special Ability |
|-------|--------|----------|----------------|
| **Wizard** | 🧙 | Like Bishop | Can jump like Knight once per game |
| **Assassin** | 🗡️ | Like Knight | Removes enemy castling when adjacent to King |
| **Guardian** | 🛡️ | Like Rook | Protects pawns on same file from diagonal captures |
| **Dragon** | 🐉 | Like Queen (3 sq max) | Can fly over one piece |
| **Elemental Pawn** | ♟/♙ | Like Pawn | Promotes to Wizard/Assassin/Dragon |

## 🎯 How to Play

1. **Click** a piece to select it (shows valid moves in green)
2. **Click** a highlighted square to move
3. **Capture** enemy pieces (shown with ⚔️)
4. **Checkmate** the enemy King to win!

### Special Moves

- **Power Surge**: Click the ⚡ button to activate, then move any piece like a Queen
- **Pawn Promotion**: When an Elemental Pawn reaches the back rank, choose to promote to Wizard, Assassin, or Dragon
- **Undo**: Take back your last move with the ↩️ button

## 🛠️ Tech Stack

- **HTML5**: Structure
- **CSS3**: Styling (Grid, Flexbox, Animations)
- **JavaScript ES6+**: Game logic (Vanilla JS)
- **No dependencies**: Pure web technologies

## 📱 Browser Compatibility

✅ Chrome 90+  
✅ Firefox 88+  
✅ Safari 14+  
✅ Edge 90+  
✅ Mobile browsers

## 🚀 Deployment

### GitHub Pages
1. Push to GitHub
2. Settings → Pages → Deploy from main branch
3. Your game will be live at: `https://username.github.io/mystic-chess/`

### Netlify
1. Drag and drop folder to Netlify
2. Instant deployment!

### Vercel
```bash
npm i -g vercel
vercel
```

## 🎨 Customization

### Change Colors
Edit `style.css` variables:
```css
/* Primary color */
#00d4ff → your color

/* Background gradient */
background: linear-gradient(135deg, #1a1a2e, #16213e);
```

### Change Piece Icons
Edit `game.js`:
```javascript
const PIECES = {
    wizard: '🧙',    // Change to any emoji
    assassin: '🗡️',
    // ...
};
```

### Add Sound Effects
Download sounds and add to `game.js`:
```javascript
const moveSound = new Audio('move.mp3');
moveSound.play();
```

## 🐛 Troubleshooting

**Problem**: Pieces won't move  
**Solution**: Make sure all 3 files are in the same folder

**Problem**: Styling looks broken  
**Solution**: Check that `style.css` is properly linked in `index.html`

**Problem**: Game logic not working  
**Solution**: Open browser console (F12) to check for errors

## 📝 License

Free to use and modify for personal projects!

## 🤝 Contributing

Feel free to fork and improve! Some ideas:
- Add AI opponent
- Implement online multiplayer
- Add more piece types
- Create different board themes
- Add move animations

## 📧 Support

For issues or questions, check the browser console for errors.

---

**Enjoy your magical chess adventure!** ⚔️🐉