# TSX → Static HTML Converter

Convert remotely downloaded `.tsx` component libraries into pure static `.html` files.

### 🚀 Features

- Downloads a ZIP archive of TSX files automatically
- Extracts into `input/`
- Recursively loads ALL `.tsx` files
- Compiles using ESBuild
- Converts JSX → static HTML (no React required)
- Outputs `.html` into `dist/`
- Works everywhere: Node, Trigger.dev, Serverless

---

## 🧩 Requirements

- Node 18+
- Internet access to download ZIP

---

## 🔧 Install

```sh
npm install
```

---

## ⚙️ Configure

Edit `build.ts` and set your TSX ZIP URL:

```ts
const ZIP_URL = "https://example.com/my-tsx.zip";
```

ZIP must extract `.tsx` components into folder structure.

---

## ▶️ Run

```sh
npm run build
```

Output HTML files will appear in:

```
dist/
  index.html
  components/button.html
  ...
```

---

## 📌 Notes

- No React, no Tailwind runtime required
- Great for Trigger.dev & backend HTML workflows
- Supports nested TSX imports & async props

---

## 🛟 Troubleshooting

| Issue                | Solution                                     |
| -------------------- | -------------------------------------------- |
| No `.html` generated | Ensure `.tsx` default export exists          |
| Styles missing       | Use inline CSS or external static stylesheet |
| Build failed         | Check console errors from component logic    |

---

## 📜 License

MIT
