"use client";

import { useState, useEffect, useRef } from "react";
import Loader from "@/components/Loader";


interface LoaderType {
  id: string;
  name: string;
  category: string;
  html: string;
  css: string;
  tailwind?: string;
  react?: string;
  nextjs?: string;
  svg?: string;
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [showModal, setShowModal] = useState<boolean>(false);
  const [currentLoader, setCurrentLoader] = useState<LoaderType | null>(null);

  // Auth State
  const [showAuthModal, setShowAuthModal] = useState<"signin" | "signup" | null>(null);
  const [user, setUser] = useState<{name: string, email: string} | null>(null);
  const [authFormData, setAuthFormData] = useState({ name: "", email: "", password: "" });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    try {
      const endpoint = showAuthModal === "signin" ? "/api/auth/signin" : "/api/auth/signup";
      const payload = showAuthModal === "signin" 
        ? { email: authFormData.email, password: authFormData.password }
        : authFormData;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (showAuthModal === "signin") {
        setUser(data.user);
        setShowAuthModal(null);
        // Show success toast
        const toast = document.getElementById("auth-toast");
        if (toast) {
          toast.innerHTML = "Successfully signed in!";
          toast.classList.add("show");
          setTimeout(() => toast.classList.remove("show"), 2000);
        }
      } else {
        // Switch to sign in after successful signup
        setShowAuthModal("signin");
        setAuthError("Account created! Please sign in.");
      }
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // New state for dynamic data and loading state
  const [loadersData, setLoadersData] = useState<LoaderType[]>([]);
  const [isLoadingLoaders, setIsLoadingLoaders] = useState(true);
  const [categories, setCategories] = useState<string[]>(["All"]);

  // Fetch loaders on initial load
  useEffect(() => {
    async function fetchLoaders() {
      try {
        const response = await fetch("/api/loaders");
        if (response.ok) {
          const data = await response.json();
          // The database returns _id, map it to id
          const mappedData = data.map((loader: any) => ({
            ...loader,
            id: loader._id || loader.id,
          }));
          setLoadersData(mappedData);

          // Extract unique categories directly from data
          const dynamicCategories = Array.from(new Set(mappedData.map((l: any) => l.category))) as string[];
          setCategories(["All", ...dynamicCategories.sort()]);
        } else {
          console.error("Failed to fetch loaders");
        }
      } catch (error) {
        console.error("Error fetching loaders:", error);
      } finally {
        setIsLoadingLoaders(false);
      }
    }
    fetchLoaders();
  }, []);

  // Customization state
  const [showCustomizePanel, setShowCustomizePanel] = useState<boolean>(false);
  const [customSize, setCustomSize] = useState<number>(48);
  const [customSpeed, setCustomSpeed] = useState<number>(1);
  const [customThickness, setCustomThickness] = useState<number>(4);
  const [customColor, setCustomColor] = useState<string>("#ffffff");
  const [customBackgroundColor, setCustomBackgroundColor] =
    useState<string>("#1a1a1a");

  // Single customization state object to manage all settings
  const [customization, setCustomization] = useState({
    size: 48,
    speed: 1,
    thickness: 4,
    color: "#ffffff",
    background: "#1a1a1a",
  });

  // Favorites state
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Load favorites from localStorage on component mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem("cssLoaderFavorites");
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (e) {
        console.error("Error parsing favorites from localStorage:", e);
        setFavorites([]);
      }
    }
  }, []);

  // Save favorites to localStorage whenever favorites change
  useEffect(() => {
    localStorage.setItem("cssLoaderFavorites", JSON.stringify(favorites));
  }, [favorites]);

  // Function to toggle favorite status
  const toggleFavorite = (loaderId: string) => {
    setFavorites((prev) => {
      if (prev.includes(loaderId)) {
        return prev.filter((id) => id !== loaderId);
      } else {
        return [...prev, loaderId];
      }
    });
  };

  // Function to check if a loader is favorited
  const isFavorited = (loaderId: string) => {
    return favorites.includes(loaderId);
  };

  // Function to get favorited loaders
  const getFavoritedLoaders = () => {
    return loadersData.filter((loader) => favorites.includes(loader.id));
  };

  // State for modal tabs
  const [activeTab, setActiveTab] = useState<"html" | "react" | "nextjs">(
    "html",
  );
  const [activeTab2, setActiveTab2] = useState<"css" | "tailwind" | "svg">(
    "css",
  );

  // Function to calculate performance score
  const getPerformanceScore = (loader: any) => {
    // Calculate performance based on CSS complexity
    const cssComplexity = loader.css.split("{").length; // Rough measure of CSS rules
    const hasAnimations =
      loader.css.includes("animation") || loader.css.includes("transform");
    const hasComplexSelectors =
      loader.css.includes(":") ||
      loader.css.includes(">") ||
      loader.css.includes("~");

    if (cssComplexity > 10 || hasComplexSelectors) return "heavy";
    if (hasAnimations) return "lightweight";
    return "lightweight";
  };

  // Expanded categories & generation now handled in the useEffect when data loads.

  // Function to generate customized CSS based on current settings
  const generateCustomizedCSS = (originalCSS: string) => {
    let customizedCSS = originalCSS;

    // Replace size values (width and height)
    customizedCSS = customizedCSS.replace(
      /width:\s*(\d+)px/g,
      `width: ${customSize}px`,
    );
    customizedCSS = customizedCSS.replace(
      /height:\s*(\d+)px/g,
      `height: ${customSize}px`,
    );

    // For loaders with different width/height, handle them separately
    customizedCSS = customizedCSS.replace(
      /width:\s*(\d+)px;/g,
      `width: ${customSize}px;`,
    );
    customizedCSS = customizedCSS.replace(
      /height:\s*(\d+)px;/g,
      `height: ${customSize}px;`,
    );

    // Replace thickness values (border-width)
    customizedCSS = customizedCSS.replace(
      /border-width:\s*(\d+)px/g,
      `border-width: ${customThickness}px`,
    );
    customizedCSS = customizedCSS.replace(
      /border:\s*(\d+)px/g,
      `border: ${customThickness}px`,
    );

    // Replace color values
    customizedCSS = customizedCSS.replace(/#fff|#ffffff/gi, customColor);
    customizedCSS = customizedCSS.replace(
      /#1a1a1a|#000000/gi,
      customBackgroundColor,
    );

    // Replace animation duration
    const animationMatches = customizedCSS.match(
      /animation:\s*[^;]*?(\d+(?:\.\d+)?)s/g,
    );
    if (animationMatches) {
      animationMatches.forEach((match) => {
        const newDuration =
          parseFloat(match.match(/\d+(?:\.\d+)?/)?.[0] || "1") * customSpeed;
        customizedCSS = customizedCSS.replace(
          match,
          match.replace(/\d+(?:\.\d+)?s/, `${newDuration.toFixed(1)}s`),
        );
      });
    }

    // Handle @keyframes durations if present
    const keyframeMatches = customizedCSS.match(
      /dur=("|')(\d+(?:\.\d+)?)s("|')/g,
    );
    if (keyframeMatches) {
      keyframeMatches.forEach((match) => {
        const duration = parseFloat(match.replace(/[^0-9.]/g, ""));
        const newDuration = duration * customSpeed;
        customizedCSS = customizedCSS.replace(
          match,
          match.replace(/\d+(?:\.\d+)?s/, `${newDuration.toFixed(1)}s`),
        );
      });
    }

    return customizedCSS;
  };

  // Alternative function to work with LoaderType objects
  const generateCustomizedCSSFromLoader = (loader: LoaderType) => {
    return generateCustomizedCSS(loader.css);
  };

  // Function to generate customized HTML with inline styles if needed
  const generateCustomizedHTML = (originalHTML: string) => {
    // For now, return original HTML as the styling is handled by CSS
    return originalHTML;
  };

  // Function to apply customization to current loader
  const getCustomizedLoader = () => {
    if (!currentLoader) return null;

    return {
      ...currentLoader,
      css: generateCustomizedCSS(currentLoader.css),
      html: generateCustomizedHTML(currentLoader.html),
    };
  };

  // Function to reset customization to default values
  const resetCustomization = () => {
    setCustomSize(48);
    setCustomSpeed(1);
    setCustomThickness(4);
    setCustomColor("#ffffff");
    setCustomBackgroundColor("#1a1a1a");
  };

  // Filter loaders based on active category, favorites view, and search query
  const filteredLoaders = (() => {
    let result = showFavorites
      ? getFavoritedLoaders()
      : activeCategory === "All"
        ? loadersData
        : loadersData.filter((l) => l.category === activeCategory);

    // Apply search filter if there's a search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (loader) =>
          loader.name.toLowerCase().includes(query) ||
          loader.category.toLowerCase().includes(query) ||
          loader.css.toLowerCase().includes(query) ||
          loader.html.toLowerCase().includes(query),
      );
    }

    return result;
  })();
  const copyLoaderCode = (
    loader: (typeof loadersData)[0],
    type: "css" | "html" | "tailwind" | "react" | "nextjs" | "svg" = "css",
  ) => {
    let text = "";

    if (type === "css") {
      text = loader.css;
    } else if (type === "html") {
      text = `${loader.html}\n\n/* CSS */\n${loader.css}`;
    } else if (type === "tailwind") {
      // For tailwind version, we would need to generate it
      text = `<!-- Tailwind version of ${loader.name} -->
<!-- This would be the Tailwind equivalent of the CSS -->
<!-- ${loader.html.replace(/className=/g, "class=")} -->`;
    } else if (type === "react") {
      // Generate React component
      const componentName = loader.name
        .replace(/\s+/g, "")
        .replace(/[^a-zA-Z0-9]/g, "");
      text = `// ${loader.name} - React Component
import React from 'react';
import './${componentName}.css'; // Import the CSS file

export default function ${componentName}() {
  return (
    ${loader.html}
  );
}

// Usage: import ${componentName} from './${componentName}';
//        <${componentName} />`;
    } else if (type === "nextjs") {
      // Generate Next.js component with 'use client' directive
      const componentName = loader.name
        .replace(/\s+/g, "")
        .replace(/[^a-zA-Z0-9]/g, "");
      text = `// ${loader.name} - Next.js Component
'use client';

import React from 'react';
import './${componentName}.css'; // Import the CSS file

export default function ${componentName}() {
  return (
    ${loader.html}
  );
}

// Usage: import ${componentName} from './${componentName}';
//        <${componentName} />`;
    } else if (type === "svg") {
      // Generate SVG version for simple loaders
      const svgName = loader.name
        .replace(/\s+/g, "")
        .replace(/[^a-zA-Z0-9]/g, "");

      // Parse loader to create SVG representation
      if (
        loader.html.includes("border-radius: 50%") ||
        loader.html.includes("circle")
      ) {
        // Circle-based loader
        text = `<!-- ${loader.name} - SVG Version -->
<svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <circle cx="24" cy="24" r="20" stroke="black" stroke-width="4" fill="none" stroke-dasharray="125.6" stroke-dashoffset="30">
    <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="1s" repeatCount="indefinite"/>
  </circle>
</svg>`;
      } else if (
        loader.html.includes("width:") &&
        loader.html.includes("height:")
      ) {
        // Rect-based loader (simple rectangular animation)
        const matchWidth = loader.html.match(/width:\s*([^;]+);/);
        const matchHeight = loader.html.match(/height:\s*([^;]+);/);
        const width = matchWidth ? parseInt(matchWidth[1]) : 48;
        const height = matchHeight ? parseInt(matchHeight[1]) : 48;

        text = `<!-- ${loader.name} - SVG Version -->
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${width}" height="${height}" fill="black">
    <animate attributeName="opacity" values="0.2;1;0.2" dur="1s" repeatCount="indefinite"/>
  </rect>
</svg>`;
      } else {
        // Generic spinner SVG
        text = `<!-- ${loader.name} - SVG Version -->
<svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <path d="M24 4V12M24 44V36M4 24H12M44 24H36M8.49 8.49L14.15 14.15M39.85 39.85L34.19 34.19M8.49 39.51L14.15 33.85M39.85 8.15L34.19 13.81" 
        stroke="black" stroke-width="4" stroke-linecap="round">
    <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="1s" repeatCount="indefinite"/>
  </path>
</svg>`;
      }
    } else if (type === "svg") {
      // Generate SVG version for simple loaders
      const svgName = loader.name
        .replace(/\s+/g, "")
        .replace(/[^a-zA-Z0-9]/g, "");

      // Parse loader to create SVG representation
      if (
        loader.html.includes("border-radius: 50%") ||
        loader.html.includes("circle")
      ) {
        // Circle-based loader
        text = `<!-- ${loader.name} - SVG Version -->
<svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <circle cx="24" cy="24" r="20" stroke="black" stroke-width="4" fill="none" stroke-dasharray="125.6" stroke-dashoffset="30">
    <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="1s" repeatCount="indefinite"/>
  </circle>
</svg>`;
      } else if (
        loader.html.includes("width:") &&
        loader.html.includes("height:")
      ) {
        // Rect-based loader (simple rectangular animation)
        const matchWidth = loader.html.match(/width:\s*([^;]+);/);
        const matchHeight = loader.html.match(/height:\s*([^;]+);/);
        const width = matchWidth ? parseInt(matchWidth[1]) : 48;
        const height = matchHeight ? parseInt(matchHeight[1]) : 48;

        text = `<!-- ${loader.name} - SVG Version -->
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${width}" height="${height}" fill="black">
    <animate attributeName="opacity" values="0.2;1;0.2" dur="1s" repeatCount="indefinite"/>
  </rect>
</svg>`;
      } else {
        // Generic spinner SVG
        text = `<!-- ${loader.name} - SVG Version -->
<svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <path d="M24 4V12M24 44V36M4 24H12M44 24H36M8.49 8.49L14.15 14.15M39.85 39.85L34.19 34.19M8.49 39.51L14.15 33.85M39.85 8.15L34.19 13.81" 
        stroke="black" stroke-width="4" stroke-linecap="round">
    <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="1s" repeatCount="indefinite"/>
  </path>
</svg>`;
      }
    }

    navigator.clipboard.writeText(text);

    // Show toast notification
    const toast = document.getElementById("copy-toast");
    if (toast) {
      toast.classList.add("show");
      setTimeout(() => {
        if (toast) toast.classList.remove("show");
      }, 2000);
    }
  };

  // Function to open modal with loader details
  const openModal = (loader: LoaderType) => {
    setCurrentLoader(loader);
    setShowModal(true);
    document.body.style.overflow = "hidden"; // Prevent background scrolling
  };

  // Function to close modal
  const closeModal = () => {
    setShowModal(false);
    setCurrentLoader(null);
    document.body.style.overflow = ""; // Enable scrolling again
  };

  // Function to copy code from modal
  const copyModalCode = (
    type: "html" | "css" | "tailwind" | "react" | "nextjs" | "svg",
  ) => {
    if (!currentLoader) return;

    let text = "";
    if (type === "html") {
      text = currentLoader.html;
    } else if (type === "css") {
      text = currentLoader.css;
    } else if (type === "tailwind") {
      text = currentLoader.tailwind || `<!-- Tailwind version of ${currentLoader.name} -->
<!-- This would be the Tailwind equivalent of the CSS -->
<!-- ${currentLoader.html.replace(/className=/g, "class=")} -->`;
    } else if (type === "react") {
      const componentName = currentLoader.name
        .replace(/\s+/g, "")
        .replace(/[^a-zA-Z0-9]/g, "");
      text = currentLoader.react || `// ${currentLoader.name} - React Component
import React from 'react';
import './${componentName}.css'; // Import the CSS file

export default function ${componentName}() {
  return (
    ${currentLoader.html}
  );
}

// Usage: import ${componentName} from './${componentName}';
//        <${componentName} />`;
    } else if (type === "nextjs") {
      const componentName = currentLoader.name
        .replace(/\s+/g, "")
        .replace(/[^a-zA-Z0-9]/g, "");
      text = currentLoader.nextjs || `// ${currentLoader.name} - Next.js Component
'use client';

import React from 'react';
import './${componentName}.css'; // Import the CSS file

export default function ${componentName}() {
  return (
    ${currentLoader.html}
  );
}

// Usage: import ${componentName} from './${componentName}';
//        <${componentName} />`;
    } else if (type === "svg") {
      if (currentLoader.svg) {
        text = currentLoader.svg;
      } else {
        // Fallback: Generate SVG version for simple loaders
        const svgName = currentLoader.name
          .replace(/\s+/g, "")
          .replace(/[^a-zA-Z0-9]/g, "");

        // Parse loader to create SVG representation
        if (
          currentLoader.html.includes("border-radius: 50%") ||
          currentLoader.html.includes("circle")
        ) {
          text = `<!-- ${currentLoader.name} - SVG Version -->
<svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <circle cx="24" cy="24" r="20" stroke="black" stroke-width="4" fill="none" stroke-dasharray="125.6" stroke-dashoffset="30">
    <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="1s" repeatCount="indefinite"/>
  </circle>
</svg>`;
        } else if (
          currentLoader.html.includes("width:") &&
          currentLoader.html.includes("height:")
        ) {
          const matchWidth = currentLoader.html.match(/width:\s*([^;]+);/);
          const matchHeight = currentLoader.html.match(/height:\s*([^;]+);/);
          const width = matchWidth ? parseInt(matchWidth[1]) : 48;
          const height = matchHeight ? parseInt(matchHeight[1]) : 48;

          text = `<!-- ${currentLoader.name} - SVG Version -->
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${width}" height="${height}" fill="black">
    <animate attributeName="opacity" values="0.2;1;0.2" dur="1s" repeatCount="indefinite"/>
  </rect>
</svg>`;
        } else {
          // Generic spinner SVG
          text = `<!-- ${currentLoader.name} - SVG Version -->
<svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
  <path d="M24 4V12M24 44V36M4 24H12M44 24H36M8.49 8.49L14.15 14.15M39.85 39.85L34.19 34.19M8.49 39.51L14.15 33.85M39.85 8.15L34.19 13.81" 
        stroke="black" stroke-width="4" stroke-linecap="round">
    <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="1s" repeatCount="indefinite"/>
  </path>
</svg>`;
        }
      }
    }

    navigator.clipboard.writeText(text);

    // Show toast notification
    const toast = document.getElementById("copy-toast");
    if (toast) {
      toast.classList.add("show");
      setTimeout(() => {
        if (toast) toast.classList.remove("show");
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden bg-[#050505] text-white selection:bg-white/20">
      {/* Dynamic Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-white/5 blur-[120px] rounded-full"></div>
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-white/5 blur-[100px] rounded-full"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer z-10"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-white"
              >
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-white">
              LoaderUI
            </span>
          </div>
          <div className="flex items-center gap-8 z-10">
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
              <a
                href="#"
                className="hover:text-white transition-all hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              >
                Resources
              </a>
              <a
                href="#"
                className="hover:text-white transition-all hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              >
                Support
              </a>
              <a
                href="#"
                className="hover:text-white transition-all hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              >
                Pricing
              </a>
              <a
                href="#"
                className="hover:text-white transition-all hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              >
                Contact
              </a>
            </nav>
            <div className="flex items-center gap-4 border-l border-white/10 pl-8">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-700 to-gray-500 flex items-center justify-center text-sm font-bold border border-white/20">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <button
                    onClick={() => {
                      setUser(null);
                      // In a real app, you would also clear the cookie
                    }}
                    className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setShowAuthModal("signin")}
                    className="text-sm font-medium text-gray-300 hover:text-white transition-colors hidden sm:block"
                  >
                    Sign In
                  </button>
                  <button
                    className="bg-white text-black px-5 py-2 rounded-full text-sm font-semibold transition-all hover:bg-gray-200 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                    onClick={() => setShowAuthModal("signup")}
                  >
                    Sign up →
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow pt-24 pb-12 relative z-10">
        {/* Hero Section */}
        <section className="max-w-5xl mx-auto px-6 py-20 text-center relative">
          {/* Decorative Star/Sparkle elements mimicking the premium UI */}
          <div className="absolute top-[10%] left-[10%] opacity-70 animate-pulse">
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"
                strokeOpacity="0.3"
              />
            </svg>
          </div>
          <div className="absolute top-[20%] right-[15%] w-16 h-16 pointer-events-none drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]">
            <svg
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M50 0C50 27.6142 72.3858 50 100 50C72.3858 50 50 72.3858 50 100C50 72.3858 27.6142 50 0 50C27.6142 50 50 27.6142 50 0Z"
                fill="url(#paint0_radial)"
              />
              <defs>
                <radialGradient
                  id="paint0_radial"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(50 50) rotate(90) scale(50)"
                >
                  <stop stopColor="white" />
                  <stop offset="1" stopColor="white" stopOpacity="0" />
                </radialGradient>
              </defs>
            </svg>
          </div>
          <div
            className="absolute bottom-[20%] right-[25%] opacity-40 animate-bounce"
            style={{ animationDuration: "3s" }}
          >
            <svg viewBox="0 0 100 100" fill="none" width="30" height="30">
              <path
                d="M50 0C50 27.6142 72.3858 50 100 50C72.3858 50 50 72.3858 50 100C50 72.3858 27.6142 50 0 50C27.6142 50 50 27.6142 50 0Z"
                fill="white"
              />
            </svg>
          </div>

          <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-white/20 bg-white/5 backdrop-blur-md text-sm font-medium text-gray-300 shadow-[0_0_10px_rgba(255,255,255,0.05)]">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              Latest AI Integration just arrived!
            </span>
          </div>

          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tighter mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-gray-500 pb-2">
            Boost your <br /> website's UX
          </h1>

          <p className="text-xl md:text-2xl text-gray-400 font-light mb-10 max-w-2xl mx-auto leading-relaxed">
            Best loading indicator app for agencies, consultants,{" "}
            <br className="hidden md:block" /> affiliates, e-commerce, saas
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              className="px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:bg-gray-200 transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.3)] flex items-center gap-2"
              onClick={() =>
                document
                  .getElementById("category-filters")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Start a Free Trial <span className="ml-1 text-xl">←</span>
            </button>
            <a 
              href="https://newvebsite.vercel.app" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[#111111] border border-white/10 text-white rounded-full font-bold text-lg hover:bg-white/5 transition-all flex items-center gap-2"
            >
              powered by newvebsite <span className="text-[10px] ml-1">↗</span>
            </a>
          </div>

          <div className="mt-20 pt-10 border-t border-white/10 flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            {/* Mock logos to match the premium design feel */}
            <div className="flex items-center gap-2 font-bold text-xl">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12.48 10.92v3.28h7.81c-.24 1.84-.85 3.18-1.78 4.15-.15.15-1.53 1.53-4.14 1.53-3.69 0-6.91-2.92-6.91-6.88 0-3.96 3.22-6.88 6.91-6.88 1.95 0 3.48.77 4.67 1.89l2.32-2.32C19.53 3.84 16.5 2 12.48 2 6.8 2 2 6.8 2 12.48c0 5.68 4.8 10.48 10.48 10.48 3.18 0 6.07-1.07 8.2-3.21 2.21-2.21 2.92-5.41 2.92-8.33 0-.62-.05-1.15-.15-1.5H12.48z" />
              </svg>{" "}
              Google
            </div>
            <div className="flex items-center gap-2 font-bold text-xl">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M15 5L8 12c-3.1 3.1-3.1 8.2 0 11.3s8.2 3.1 11.3 0C22.4 20.2 24 16.3 24 12" />
              </svg>{" "}
              Framer
            </div>
            <div className="flex items-center gap-2 font-bold text-xl">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 17.005 22 12c0-5.523-4.477-10-10-10z" />
              </svg>{" "}
              Apple
            </div>
            <div className="flex items-center gap-2 font-bold text-xl">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M14.54 9.12V5.55..."></path>
              </svg>{" "}
              Adobe
            </div>
            <div className="flex items-center gap-2 font-bold text-xl">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>{" "}
              LinkedIn
            </div>
          </div>
        </section>

        {/* Features Bento Grid Section */}
        <section className="max-w-6xl mx-auto px-6 py-20 relative">
          <div className="mb-12">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-widest uppercase text-gray-400 mb-4">
              <span className="w-4 h-4 rounded-sm bg-white/10 border border-white/20 flex items-center justify-center">
                O
              </span>{" "}
              Features
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
              Loader Tool That <br /> Delivers Real UX Feel
            </h2>
            <p className="text-gray-400 max-w-lg text-lg">
              Our proven methods help you climb user retention faster than ever,
              with no technical skills required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px]">
            {/* Feature 1: Pure CSS */}
            <div className="md:col-span-2 rounded-[2rem] bg-[#0A0A0A] border border-white/10 p-8 flex flex-col justify-between overflow-hidden relative group hover:border-white/20 transition-colors shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px] group-hover:bg-white/10 transition-colors"></div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2">100% Pure CSS</h3>
                <p className="text-gray-400">
                  No heavy JavaScript libraries. Lightning fast performance.
                </p>
              </div>
              <div className="flex gap-4 relative z-10 mt-8">
                <div className="flex-1 bg-black rounded-xl p-4 border border-white/5 flex flex-col gap-3">
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden leading-none">
                    <div className="h-full bg-white w-[90%]"></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 font-mono">
                    <span>Performance</span>
                    <span>Score 99</span>
                  </div>
                </div>
                <div className="flex-1 bg-black rounded-xl p-4 border border-white/5 flex flex-col gap-3">
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden leading-none">
                    <div className="h-full bg-white w-[100%]"></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 font-mono">
                    <span>Dependencies</span>
                    <span>0 MB</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2: 1-Click Export */}
            <div className="rounded-[2rem] bg-[#0A0A0A] border border-white/10 p-8 flex flex-col items-center justify-center overflow-hidden relative group hover:border-white/20 transition-colors">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/[0.02]"></div>
              <div className="flex flex-col gap-3 w-full max-w-[180px] relative z-10 transform group-hover:scale-105 transition-transform">
                <div className="bg-[#111] p-3 rounded-lg border border-white/10 shadow-lg text-sm text-center font-mono text-gray-300">
                  Copy React
                </div>
                <div className="bg-white text-black p-3 rounded-lg shadow-[0_0_15px_rgba(255,255,255,0.2)] text-sm text-center font-bold">
                  Copy Next.js
                </div>
                <div className="bg-[#111] p-3 rounded-lg border border-white/10 shadow-lg text-sm text-center font-mono text-gray-300">
                  Copy HTML/CSS
                </div>
              </div>
              <h3 className="text-xl font-bold mt-8 relative z-10 text-center">
                1-Click Export
              </h3>
            </div>

            {/* Feature 3: Customizable */}
            <div className="rounded-[2rem] bg-gradient-to-br from-[#111] to-[#050505] border border-white/10 p-8 flex flex-col justify-between overflow-hidden relative group hover:border-white/20 transition-colors md:col-span-1">
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2">Fully Custom</h3>
                <p className="text-gray-400 text-sm">
                  Tweak size, speed, color and thickness instantly.
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-full h-8 bg-black border border-white/10 rounded-full overflow-hidden p-1">
                    <div className="h-full bg-white/20 rounded-full w-2/3 backdrop-blur-sm"></div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-6 h-6 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
                  <div className="w-6 h-6 rounded-full bg-red-500"></div>
                  <div className="w-6 h-6 rounded-full bg-blue-500"></div>
                  <div className="w-6 h-6 rounded-full bg-green-500"></div>
                </div>
              </div>
            </div>

            {/* Feature 4: 180+ Variations */}
            <div className="md:col-span-2 rounded-[2rem] bg-[#0A0A0A] border border-white/10 p-8 flex flex-col md:flex-row items-center justify-between overflow-hidden relative group hover:border-white/20 transition-colors">
              <div className="relative z-10 md:w-1/2">
                <div className="text-6xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-600">
                  500+
                </div>
                <h3 className="text-2xl font-bold mb-2">Premium Loaders</h3>
                <p className="text-gray-400">
                  Spinners, dots, bars, 3D illusions and skeleton screens ready
                  to drop into your project.
                </p>
              </div>
              <div className="relative z-10 md:w-1/2 h-full flex items-center justify-center mt-8 md:mt-0 perspective-[1000px]">
                <div className="grid grid-cols-3 gap-6 transform rotate-y-[-10deg] rotate-x-[10deg] group-hover:rotate-0 transition-transform duration-700">
                  <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                  <div className="flex gap-2 items-center">
                    <span className="w-3 h-3 bg-white rounded-full animate-bounce"></span>
                    <span
                      className="w-3 h-3 bg-white rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></span>
                    <span
                      className="w-3 h-3 bg-white rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    ></span>
                  </div>
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex flex-col gap-2 p-2">
                    <div className="w-full h-2 bg-white rounded-full"></div>
                    <div className="w-3/4 h-2 bg-white/50 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="sticky top-16 z-30 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5 mb-16">
          <div className="max-w-7xl mx-auto px-6">
            <div
              className="flex overflow-x-auto gap-3 py-5 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent hover:scrollbar-thumb-white/40 pb-6"
              id="category-filters"
            >
              {!showFavorites ? (
                <>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 border ${
                        activeCategory === cat
                          ? "bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                          : "bg-transparent text-gray-400 border-white/10 hover:border-white/30 hover:text-white"
                      }`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </>
              ) : (
                // Show a favorites indicator when showing favorites
                <div className="px-5 py-2.5 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)] flex items-center gap-2">
                  <span className="text-yellow-400">★</span> Favorites ({favorites.length})
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Loaders Grid */}
        <section className="max-w-7xl mx-auto px-6 pb-32 min-h-[500px]">
          {isLoadingLoaders ? (
            <div className="w-full py-20 flex flex-col items-center justify-center">
              <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
              <p className="text-gray-400">Loading premium loaders from database...</p>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
              id="loaders-grid"
            >
              {filteredLoaders.length === 0 ? (
                <div className="col-span-full py-20 text-center text-gray-400">
                  <p>No loaders found in this category.</p>
                </div>
              ) : (
                filteredLoaders.map((loader) => (
                  <div
                    key={loader.id}
                    className="bg-[#0A0A0A] border border-white/10 rounded-[1.5rem] flex flex-col items-center justify-between group hover:border-white/30 hover:shadow-[0_0_40px_rgba(255,255,255,0.05)] transition-all duration-500 relative overflow-hidden"
                  >
                    {/* Glow effect on hover */}
                    <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                    
                    <div className="h-40 w-full flex items-center justify-center relative">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)]"></div>
                      <div className="transform scale-125 group-hover:scale-150 transition-transform duration-700 ease-out z-10">
                        <Loader loader={loader} />
                      </div>
                    </div>
                    <div className="w-full p-5 flex flex-col gap-4 border-t border-white/5 bg-black/50 backdrop-blur-sm z-10 mt-auto">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm text-white truncate max-w-[55%]">
                          {loader.name}
                        </h3>
                        <div className="flex gap-1.5">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 bg-white/5 px-2 py-1 rounded-md border border-white/10">
                            {loader.category}
                          </span>
                          <span
                            className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md border ${
                              getPerformanceScore(loader) === "lightweight"
                                ? "bg-green-500/10 text-green-400 border-green-500/20"
                                : getPerformanceScore(loader) === "heavy"
                                  ? "bg-red-500/10 text-red-400 border-red-500/20"
                                  : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                            }`}
                          >
                            {getPerformanceScore(loader) === "lightweight" ? "FAST" : getPerformanceScore(loader).toUpperCase()}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(loader)}
                          className="flex-1 py-2.5 text-xs font-bold bg-white text-black rounded-lg hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                          Get Code
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(loader.id);
                          }}
                          className={`w-10 flex items-center justify-center text-sm font-bold rounded-lg transition-all ${
                            isFavorited(loader.id)
                              ? "bg-white/10 text-white border border-white/20 hover:bg-white/20"
                              : "bg-transparent text-gray-500 border border-white/10 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          {isFavorited(loader.id) ? "★" : "☆"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </main>

      {/* Customization logic removed */}

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#050505] py-16 relative overflow-hidden">
        {/* Glow behind footer */}
        <div className="absolute bottom-[-50%] left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-white/5 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-sm text-gray-500">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 17 12 22 22 17"></polyline>
                <polyline points="2 12 12 17 22 12"></polyline>
              </svg>
            </div>
            <div>
              <p className="font-bold text-white mb-1">LoaderUI</p>
              <p>&copy; 2026 Developer Edition.</p>
            </div>
          </div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors font-medium">
              Privacy
            </a>
            <a href="#" className="hover:text-white transition-colors font-medium">
              Terms
            </a>
            <a href="#" className="hover:text-white transition-colors font-medium flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl w-full max-w-md p-8 relative shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            <button
              onClick={() => {
                setShowAuthModal(null);
                setAuthError("");
                setAuthFormData({ name: "", email: "", password: "" });
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors p-2"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <h2 className="text-2xl font-bold mb-2">
              {showAuthModal === "signin" ? "Welcome back" : "Create an account"}
            </h2>
            <p className="text-gray-400 text-sm mb-6">
              {showAuthModal === "signin"
                ? "Sign in to access your saved loaders and premium features."
                : "Join LoaderUI to save and customize your favorite loaders."}
            </p>

            {authError && (
              <div className={`p-3 rounded-lg mb-6 text-sm ${authError.includes('created') ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {showAuthModal === "signup" && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={authFormData.name}
                    onChange={(e) => setAuthFormData({...authFormData, name: e.target.value})}
                    className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors"
                    placeholder="John Doe"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={authFormData.email}
                  onChange={(e) => setAuthFormData({...authFormData, email: e.target.value})}
                  className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={authFormData.password}
                  onChange={(e) => setAuthFormData({...authFormData, password: e.target.value})}
                  className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 mt-4"
              >
                {authLoading ? "Processing..." : showAuthModal === "signin" ? "Sign In" : "Sign Up"}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-400">
              {showAuthModal === "signin" ? (
                <>
                  Don't have an account?{" "}
                  <button onClick={() => { setShowAuthModal("signup"); setAuthError(""); }} className="text-white hover:underline">
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button onClick={() => { setShowAuthModal("signin"); setAuthError(""); }} className="text-white hover:underline">
                    Sign in
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
{/* Toast Notification */}
      <div
        id="auth-toast"
        className="fixed top-4 right-4 bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-xl transform transition-all duration-300 translate-y-[-150%] opacity-0 z-100 [&.show]:translate-y-0 [&.show]:opacity-100"
      ></div>

      {/* Code Modal */}
      {showModal && currentLoader && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6 md:p-12 overflow-hidden">
          {/* Animated Background blur */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-xl transition-opacity animate-in fade-in duration-300" onClick={closeModal}></div>
          
          {/* Modal Container */}
          <div className="w-full max-w-6xl h-full max-h-[90vh] md:h-[85vh] bg-[#0A0A0A] rounded-[2rem] border border-white/10 shadow-[0_0_80px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden relative z-10 animate-in zoom-in-95 duration-300">
            {/* Gradient glow over modal */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#050505]">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  {currentLoader.name}
                </h2>
                <span className="hidden sm:inline-block px-2.5 py-1 rounded bg-[#111] text-xs font-medium text-gray-400 border border-white/5 uppercase tracking-widest">
                  {currentLoader.category}
                </span>
              </div>
              <button
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                onClick={closeModal}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="flex-grow flex flex-col md:flex-row overflow-hidden bg-black relative">
              
              {/* Left Column: Live Preview */}
              <div className="md:w-1/3 border-b md:border-b-0 md:border-r border-white/10 bg-[#0A0A0A] flex flex-col items-center justify-center relative p-8 group">
                {/* Subtle radial glow behind loader */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)] opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute top-6 left-6 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#111] border border-white/10 flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  </div>
                  <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                    Preview
                  </span>
                </div>
                <div className="transform scale-[2] mt-8 group-hover:scale-[2.2] transition-transform duration-700 ease-out z-10">
                  <Loader loader={currentLoader} />
                </div>
              </div>

              {/* Right Column: Code Tabs */}
              <div className="md:w-2/3 flex flex-col bg-[#050505]">
                {/* Tabs Grid */}
                <div className="grid grid-cols-3 divide-x divide-white/5 border-b border-white/10">
                  <div className="flex bg-[#0A0A0A]">
                    <button
                      className={`flex-1 py-4 flex justify-center text-[11px] font-bold font-mono tracking-widest transition-colors relative ${activeTab === "html" ? "text-white" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}
                      onClick={() => setActiveTab("html")}
                    >
                      HTML
                      {activeTab === "html" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>}
                    </button>
                    <button
                      className={`flex-1 py-4 flex justify-center text-[11px] font-bold font-mono tracking-widest transition-colors relative border-l border-white/5 ${activeTab === "react" ? "text-white" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}
                      onClick={() => setActiveTab("react")}
                    >
                      REACT
                      {activeTab === "react" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--react-color,#61dafb)] shadow-[0_0_10px_rgba(97,218,251,0.5)]"></div>}
                    </button>
                    <button
                      className={`flex-1 py-4 flex justify-center text-[11px] font-bold font-mono tracking-widest transition-colors relative border-l border-white/5 ${activeTab === "nextjs" ? "text-white" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}
                      onClick={() => setActiveTab("nextjs")}
                    >
                      NEXT.JS
                      {activeTab === "nextjs" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>}
                    </button>
                  </div>
                  <div className="flex bg-[#0A0A0A]">
                    <button
                      className={`flex-1 py-4 flex justify-center text-[11px] font-bold font-mono tracking-widest transition-colors relative ${activeTab2 === "css" ? "text-white" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}
                      onClick={() => setActiveTab2("css")}
                    >
                      CSS
                      {activeTab2 === "css" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>}
                    </button>
                    <button
                      className={`flex-1 py-4 flex justify-center text-[11px] font-bold font-mono tracking-widest transition-colors relative border-l border-white/5 ${activeTab2 === "tailwind" ? "text-white" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}
                      onClick={() => setActiveTab2("tailwind")}
                    >
                      TAILWIND
                      {activeTab2 === "tailwind" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--tailwind-color,#38bdf8)] shadow-[0_0_10px_rgba(56,189,248,0.5)]"></div>}
                    </button>
                    <button
                      className={`flex-1 py-4 flex justify-center text-[11px] font-bold font-mono tracking-widest transition-colors relative border-l border-white/5 ${activeTab2 === "svg" ? "text-white" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}
                      onClick={() => setActiveTab2("svg")}
                    >
                      SVG
                      {activeTab2 === "svg" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-orange-400 shadow-[0_0_10px_rgba(251,146,60,0.5)]"></div>}
                    </button>
                  </div>
                </div>

                {/* Code Panels */}
                <div className="flex-1 flex overflow-hidden divide-x divide-white/5">
                  {/* First Column code */}
                  <div className="flex-1 flex flex-col relative bg-[#111]">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-b from-black/50 to-transparent z-10"></div>
                    <div className="flex-1 p-6 overflow-y-auto text-sm font-mono text-gray-300 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                      {activeTab === "html" && (
                        <pre><code>{currentLoader.html}</code></pre>
                      )}
                      {activeTab === "react" && (
                        <pre><code>{currentLoader.react}</code></pre>
                      )}
                      {activeTab === "nextjs" && (
                        <pre><code>{currentLoader.nextjs}</code></pre>
                      )}
                    </div>
                    <div className="p-4 border-t border-white/5 bg-[#050505]">
                      <button
                        onClick={() => copyModalCode(activeTab)}
                        className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold font-mono tracking-widest rounded transition-colors flex items-center justify-center gap-2 border border-white/10"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        COPY {activeTab.toUpperCase()}
                      </button>
                    </div>
                  </div>

                  {/* Second Column code */}
                  <div className="flex-1 flex flex-col relative bg-[#111]">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-b from-black/50 to-transparent z-10"></div>
                    <div className="flex-1 p-6 overflow-y-auto text-sm font-mono text-gray-300 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                      {activeTab2 === "css" && (
                        <pre><code>{currentLoader.css}</code></pre>
                      )}
                      {activeTab2 === "tailwind" && (
                        <pre><code>{currentLoader.tailwind}</code></pre>
                      )}
                      {activeTab2 === "svg" && (
                        <pre><code>{currentLoader.svg}</code></pre>
                      )}
                    </div>
                    <div className="p-4 border-t border-white/5 bg-[#050505]">
                      <button
                        onClick={() => copyModalCode(activeTab2)}
                        className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold font-mono tracking-widest rounded transition-colors flex items-center justify-center gap-2 border border-white/10"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        COPY {activeTab2.toUpperCase()}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
{/* Toast Notification */}
      <div
        id="copy-toast"
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] bg-white text-black px-6 py-3 rounded-full font-medium text-sm shadow-[0_0_20px_rgba(255,255,255,0.2)] opacity-0 pointer-events-none transition-all duration-300 [&.show]:opacity-100 [&.show]:translate-y-[-20px]"
      >
        Copied to clipboard!
      </div>
    </div>
  );
}
