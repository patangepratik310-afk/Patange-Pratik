/**
 * This service replicates the specific OpenCV logic requested:
 * 1. Grayscale
 * 2. Invert
 * 3. Gaussian Blur
 * 4. Color Dodge (Mix)
 */

export const processImageToSketch = async (
  imageUrl: string, 
  blurIntensity: number
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageUrl;

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        // Set canvas dimensions
        canvas.width = img.width;
        canvas.height = img.height;

        // 1. Draw Original
        ctx.drawImage(img, 0, 0);
        
        // Get raw pixel data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const width = canvas.width;
        const height = canvas.height;

        // --- Step 1: Grayscale ---
        // Create a buffer for grayscale values
        const grayBuffer = new Uint8ClampedArray(width * height);
        
        for (let i = 0; i < data.length; i += 4) {
          // BGR to Gray conversion (OpenCV logic uses 0.114*B + 0.587*G + 0.299*R)
          // Standard luminance: 0.299*R + 0.587*G + 0.114*B
          const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          grayBuffer[i / 4] = gray;
        }

        // --- Step 2: Invert ---
        // We need an inverted version to blur.
        // In the python code: inverted_image = 255 - gray_image
        const invertedBuffer = new Uint8ClampedArray(width * height * 4);
        for (let i = 0; i < grayBuffer.length; i++) {
          const invertedVal = 255 - grayBuffer[i];
          const idx = i * 4;
          invertedBuffer[idx] = invertedVal;     // R
          invertedBuffer[idx + 1] = invertedVal; // G
          invertedBuffer[idx + 2] = invertedVal; // B
          invertedBuffer[idx + 3] = 255;         // A
        }

        // --- Step 3: Gaussian Blur ---
        // To achieve a high performance blur in JS similar to cv2.GaussianBlur,
        // we can use the canvas `filter` property on an offscreen canvas.
        const blurCanvas = document.createElement('canvas');
        blurCanvas.width = width;
        blurCanvas.height = height;
        const blurCtx = blurCanvas.getContext('2d');
        
        if (!blurCtx) {
          reject(new Error("Could not get blur canvas context"));
          return;
        }

        // Put the inverted image onto the blur canvas
        const invertedImageData = new ImageData(invertedBuffer, width, height);
        blurCtx.putImageData(invertedImageData, 0, 0);

        // Apply the blur using CSS filter equivalent
        // Note: OpenCV ksize is kernel size. Sigma is roughly 0.3*((ksize-1)*0.5 - 1) + 0.8
        // For simplicity in web mapping: ksize 21 is roughly 10px radius in CSS filter
        const blurRadius = Math.max(1, (blurIntensity - 1) / 2);
        
        // We need to draw the canvas onto itself with the filter active
        // Create a temporary image from the blur canvas to draw it back with filter
        const tempImg = document.createElement('canvas');
        tempImg.width = width;
        tempImg.height = height;
        const tempCtx = tempImg.getContext('2d');
        if(!tempCtx) throw new Error("Temp context failed");
        
        tempCtx.putImageData(invertedImageData, 0, 0);
        
        blurCtx.clearRect(0, 0, width, height);
        blurCtx.filter = `blur(${blurRadius}px)`;
        blurCtx.drawImage(tempImg, 0, 0);
        blurCtx.filter = 'none'; // Reset

        // Get the blurred inverted data
        const blurredImageData = blurCtx.getImageData(0, 0, width, height);
        const blurredData = blurredImageData.data;

        // --- Step 4: Color Dodge (The "Sketch" Magic) ---
        // sketch = cv2.divide(gray_image, 255 - blurred, scale=256)
        // Mathematically: result = gray / (255 - blurred_inverted_pixel) * 256
        
        const finalData = ctx.createImageData(width, height);
        const output = finalData.data;

        for (let i = 0; i < grayBuffer.length; i++) {
          const grayVal = grayBuffer[i];
          
          // The blurred canvas contains the INVERTED image that was blurred.
          // So blurredData[i*4] is the "blurred inverted" value.
          const blurredInvertedVal = blurredData[i * 4];

          // The formula: gray / (255 - blurred_inverted) * 256
          // Avoid division by zero
          const denominator = 255 - blurredInvertedVal;
          
          let result = 0;
          if (denominator === 0) {
            result = 255;
          } else {
            result = (grayVal / denominator) * 256;
          }

          // Clamp to 255
          if (result > 255) result = 255;
          if (result < 0) result = 0;

          const idx = i * 4;
          output[idx] = result;     // R
          output[idx + 1] = result; // G
          output[idx + 2] = result; // B
          output[idx + 3] = 255;    // Alpha
        }

        // Put final sketch back on main canvas
        ctx.putImageData(finalData, 0, 0);
        
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch (e) {
        reject(e);
      }
    };

    img.onerror = (err) => reject(err);
  });
};