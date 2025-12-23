//this page exports a function with the same name that shows a loading signale in the center of the page
//using the photos from the folder this file is in:
//loading image 1.jpg, loading image 2.jpg, loading image 3.jpg and loading image 4.jpg.
//loading them in a loop every 300 milliseconds until the function hideLoadingSignale is called.
import loading1 from "./loading image 1.jpg";
import loading2 from "./loading image 2.jpg";
import loading3 from "./loading image 3.jpg";
import loading4 from "./loading image 4.jpg";

let loadingInterval = null;
let loadingElement = null;
let currentImage = 0;

export function showLoadingSignale() {
    currentImage = 0;
    const images = [loading1, loading2, loading3, loading4];
    
    // Create loading overlay
    loadingElement = document.createElement("div");
    loadingElement.id = "loading-overlay";
    loadingElement.style.position = "fixed";
    loadingElement.style.top = "0";
    loadingElement.style.left = "0";
    loadingElement.style.width = "100vw";
    loadingElement.style.height = "100vh";
    loadingElement.style.backgroundColor = "transparent";
    loadingElement.style.display = "flex";
    loadingElement.style.flexDirection = "column";
    loadingElement.style.alignItems = "center";
    loadingElement.style.justifyContent = "center";
    loadingElement.style.zIndex = "9999";
    
    // Create image element
    const imgElement = document.createElement("img");
    imgElement.src = images[currentImage];
    imgElement.style.maxWidth = "100%";
    imgElement.style.maxHeight = "100%";
    imgElement.style.objectFit = "contain";

    
    loadingElement.appendChild(imgElement);
    document.body.appendChild(loadingElement);
    
    // Start animation
    loadingInterval = setInterval(() => {
        currentImage = (currentImage + 1) % images.length;
        imgElement.src = images[currentImage];
    }, 300);
}

export function hideLoadingSignale() {
    if (loadingInterval) {
        clearInterval(loadingInterval);
        loadingInterval = null;
    }
    if (loadingElement && loadingElement.parentNode) {
        loadingElement.parentNode.removeChild(loadingElement);
        loadingElement = null;
    }
}