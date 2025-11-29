# InstaSketch Pro ✏️

InstaSketch Pro is a web application that converts photos into pencil sketches instantly using client-side computer vision algorithms. It also features an AI Art Critic powered by the Google Gemini API to analyze your sketches.

![Project Preview](https://via.placeholder.com/800x400?text=InstaSketch+Preview)

## 🚀 Features

*   **Instant Conversion**: Uses the Color Dodge algorithm (Grayscale -> Invert -> Blur -> Mix) to create realistic pencil sketches.
*   **Privacy First**: All image processing happens in your browser. Images are not uploaded to a server for processing.
*   **AI Analysis**: Optional integration with Google Gemini to critique and analyze the generated art.
*   **Adjustable Settings**: Control the line thickness and blur intensity.
*   **Compare Mode**: Side-by-side comparison of the original photo and the sketch.

## 🛠️ Tech Stack

*   **React** (v19)
*   **TypeScript**
*   **Vite**
*   **Tailwind CSS**
*   **Google Gemini API** (`@google/genai`)
*   **Canvas API** (for image manipulation)

## 📦 How to Run Locally

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/insta-sketch-pro.git
    cd insta-sketch-pro
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Set up Environment Variables**
    Create a `.env` file in the root directory:
    ```env
    # Optional: Only needed for the AI Analysis feature
    VITE_GEMINI_API_KEY=your_gemini_api_key_here
    ```

4.  **Run the Development Server**
    ```bash
    npm run dev
    ```

## 🌐 How to Deploy

### Vercel (Recommended)

1.  Push this code to a GitHub repository.
2.  Go to [Vercel](https://vercel.com) and sign up/login.
3.  Click **"Add New"** > **"Project"**.
4.  Select your `insta-sketch-pro` repository.
5.  In the "Environment Variables" section, add `API_KEY` (or `VITE_GEMINI_API_KEY` depending on how you configure it) if you want the AI features to work.
6.  Click **Deploy**.

### Netlify

1.  Push code to GitHub.
2.  Go to [Netlify](https://netlify.com).
3.  Click **"Add new site"** > **"Import an existing project"**.
4.  Select GitHub and your repository.
5.  Set the build command to `npm run build` and publish directory to `dist`.
6.  Add environment variables under "Site settings".
7.  Deploy.

## 📝 License

MIT License. Feel free to use this project for your own portfolio!
