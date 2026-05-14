# GitHub Sharing Guide

This guide will help you share your `test-filter.html` file and the entire project with your team via GitHub.

## Step 1: Initialize Git Repository

Open your terminal in the project directory and run:

```bash
cd ~/Documents/Bob/ai-design-news-curator
git init
```

## Step 2: Create .gitignore File

Create a `.gitignore` file to exclude sensitive files:

```bash
# Create .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/

# Environment variables
.env
.env.local

# Logs
*.log
npm-debug.log*

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/

# Output
dist/
build/
EOF
```

## Step 3: Add and Commit Files

```bash
# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Add newsletter generator with test-filter.html"
```

## Step 4: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Fill in:
   - **Repository name**: `ai-design-news-curator`
   - **Description**: "AI-powered design news newsletter generator"
   - **Visibility**: Choose **Private** (for team only) or **Public**
   - **DO NOT** initialize with README (you already have files)
4. Click **"Create repository"**

## Step 5: Connect Local Repository to GitHub

GitHub will show you commands. Use these:

```bash
# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/ai-design-news-curator.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 6: Share with Your Team

### Option A: Add Team Members as Collaborators (Private Repo)

1. Go to your repository on GitHub
2. Click **Settings** → **Collaborators**
3. Click **"Add people"**
4. Enter team members' GitHub usernames or emails
5. They'll receive an invitation to access the repository

### Option B: Share Repository Link (Public Repo)

Simply share the repository URL:
```
https://github.com/YOUR_USERNAME/ai-design-news-curator
```

## Step 7: Team Members Can Access the HTML File

### Method 1: Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/ai-design-news-curator.git
cd ai-design-news-curator
```

Then open `test-filter.html` in a browser.

### Method 2: View HTML Directly on GitHub

Team members can:
1. Navigate to the file on GitHub: `test-filter.html`
2. Click **"Raw"** button to see the source
3. Right-click → **"Save As"** to download

### Method 3: Use GitHub Pages (Live Preview)

Enable GitHub Pages for a live URL:

1. Go to repository **Settings** → **Pages**
2. Under **Source**, select **"main"** branch
3. Click **Save**
4. Your HTML will be available at:
   ```
   https://YOUR_USERNAME.github.io/ai-design-news-curator/test-filter.html
   ```

## Updating the File

When you make changes:

```bash
# Stage changes
git add test-filter.html

# Commit with descriptive message
git commit -m "Update filter functionality"

# Push to GitHub
git push
```

Team members can pull updates:
```bash
git pull
```

## Quick Reference Commands

```bash
# Check status
git status

# See changes
git diff

# View commit history
git log --oneline

# Create a new branch for experiments
git checkout -b feature/new-filter

# Switch back to main
git checkout main
```

## Troubleshooting

### Authentication Issues
If you get authentication errors, you may need to:
1. Set up a Personal Access Token (PAT)
2. Go to GitHub → Settings → Developer settings → Personal access tokens
3. Generate new token with `repo` scope
4. Use the token as your password when pushing

### Alternative: Use GitHub Desktop
If you prefer a GUI:
1. Download [GitHub Desktop](https://desktop.github.com/)
2. Sign in with your GitHub account
3. Add your local repository
4. Publish to GitHub with a few clicks

## Best Practices

1. **Commit often** with clear messages
2. **Pull before pushing** to avoid conflicts
3. **Use branches** for experimental features
4. **Review changes** before committing
5. **Keep sensitive data** out of the repository (use .gitignore)

---

**Need Help?** Check [GitHub Docs](https://docs.github.com) or ask your team!