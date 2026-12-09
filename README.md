# Hu Meng | Research portfolio

This is the static GitHub Pages version, separate from Wix. No build step, dependency installation, or Wix account is required.

## Update on Windows

1. Edit `index.html` for biography, projects, publications, and links. Edit `styles.css` for the layout and colors.
2. Open `index.html` locally to preview.
3. From PowerShell in this repository, run:

   ```powershell
   git pull --ff-only
   git status
   git add index.html styles.css
   git commit -m "Update research portfolio"
   git push origin main
   ```

   If GitHub asks you to sign in, complete Git Credential Manager's browser sign-in yourself.

## First Pages setup

On GitHub, go to **Settings > Pages**, choose **Deploy from a branch**, then choose **main** and **/(root)** and save. After the Pages deployment succeeds, GitHub should show the live address. Later pushes to `main` rebuild the site automatically.

Everything in this public repository is public. Do not commit passwords, unpublished data, personal records, private CVs, or account information. The Wix form and Wix-only dynamic features are not part of this static version.
