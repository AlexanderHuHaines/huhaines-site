# huhaines.com

A plain HTML/CSS/JS site. There's no build step: the folder itself is the website.

```
content.js   ← EVERYTHING YOU EDIT: your text, sections, films, Bunny + Photolog settings
index.html   the page shell (no need to touch)
style.css    the look (font, layout, light/dark colours)
fonts/       Huhaines Mono font files
main.js      the player, sections and Photolog (no need to touch)
hls.min.js   streaming helper (don't edit)
media/       optional: your own poster stills
```

Open `content.js` in any text editor. TextEdit works if you use Format > Make Plain Text.

## Font: Huhaines Mono

The site uses **Huhaines Mono**, a custom font made for this site. It's based on Courier Prime, with sharp angular brackets, square dots and angled commas. All the text uses Light, and the section names use Bold. The files are in the `fonts` folder. It's free to use and change under the SIL Open Font License (`fonts/LICENSE-OFL.txt`).

## How the site works

- The left column shows your name, location, email and Instagram, then the four sections: **Works, Commissions, Archive, Photolog**.
- Clicking a section shows its films in the middle column, and that section's list of titles opens up under its name. Clicking a title scrolls to that film.
- Each section has its own address, like `huhaines.com/#commissions` or `huhaines.com/#photolog`, so you can send someone straight to one.
- Under the sections is **Mode - Light/Dark**, which switches the whole site between white and black. The site remembers each visitor's choice.
- At the top right is the **volume control**, a thin cross. Visitors drag the crossbar up (louder) or down (quieter), or click on the line. A number shows beside it while they adjust it, then fades out over about 3 seconds. It's hidden on phones, which use their own volume buttons.
- **Photos** (like Pano self portrait) sit centred on the screen with their caption underneath. Clicking one opens it full screen. The arrow keys move between photos, and a click or Esc closes it.
- **Easter egg:** clicking the bottom-left corner of the page shows a blue "An error has occurred" screen. Any key, click or tap goes back to the site.
- Every film is already listed with its title. Its video appears as soon as you add its Bunny Video ID.

## 1. Videos (Bunny Stream)

1. Sign up at bunny.net (14-day free trial, no card needed), go to **Stream**, and add a **Video Library**.
2. In the library, open **Encoding**, tick **2160p (4K)** along with the lower qualities, and save.
3. Upload your full-quality exports and choose a thumbnail for each.
4. In `content.js`:
   - Paste the library's **CDN Hostname** (from the library's **API** page) into `const BUNNY_HOST = "";`
   - Paste each film's **Video ID** into its `bunny: ""`

**To add a new film:** copy a line like `{ title: "...", bunny: "" },` into the right section and change it.
**To reorder films:** move the lines around.

If videos don't play on the live site, go to Bunny, open your library, then **Security**. If **Allowed domains** has anything in it, add `huhaines.com` and `www.huhaines.com`.

## 2. Photolog (daily iPhone photos)

The photos are stored on Cloudinary, which has a free plan. Any photo you upload there tagged `Photolog` shows up on the site automatically, newest first, in a loose three-column grid (two columns on phones). Clicking a photo opens it full screen. You don't need to touch the code or redeploy. iPhone HEIC photos get converted for the web automatically.

**One-time setup:**
1. Sign up at cloudinary.com (free plan). Copy your **Cloud name** from the dashboard and paste it into `content.js`:
   `const PHOTOLOG_CLOUD = "your-cloud-name";`
2. Go to **Settings**, then **Security**. Under **Restricted media types**, **untick "Resource list"** and save. This lets the site fetch your list of photolog photos.
3. Go to **Settings**, then **Upload**, then **Upload presets**, and add a preset with **Tags** set to `photolog`. Then set it as the default preset for **Media Library** uploads. Every photo you upload gets tagged automatically.

**Every day, from your iPhone:**
1. Open cloudinary.com in Safari and log in. Tip: use Share, then Add to Home Screen, to put it on your home screen like an app.
2. Go to **Media Library**, tap **Upload**, choose your photos from your camera roll, and upload.
3. Refresh huhaines.com/#photolog and they're there. Cloudinary can take a minute or two to update the list.

**To remove a photo:** delete it in the Cloudinary Media Library, or remove its `photolog` tag.

## 3. Put the site online (Netlify, free)

1. Go to app.netlify.com/drop and sign up.
2. Drag the whole `huhaines-site` folder onto the page.
3. In Netlify, go to **Domain management**, choose **Add a domain**, and enter `huhaines.com`.

When you change `content.js` later, for example to add a Video ID, drag the folder onto your site's **Deploys** page in Netlify again to update it.

## 4. Point huhaines.com at it (Moniker, under Modify Domain Setup)

| Type | Name | Change value to |
|---|---|---|
| A | @ | `75.2.60.5` (Netlify) |
| CNAME | www | your Netlify address, e.g. `something.netlify.app.` |

You can also delete the `replit-verify` TXT row. **Don't touch the MX row or the google-site-verification TXT row**, because they keep your email working.
