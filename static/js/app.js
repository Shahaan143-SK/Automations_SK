const form = document.getElementById("transcribe-form");
const urlInput = document.getElementById("video-url");
const statusAlert = document.getElementById("status-alert");
const transcriptCard = document.getElementById("transcript-card");
const transcriptText = document.getElementById("transcript-text");
const submitBtn = document.getElementById("submit-btn");
const loadingSpinner = document.getElementById("loading-spinner");
const copyBtn = document.getElementById("copy-btn");
const downloadTxtBtn = document.getElementById("download-txt-btn");
const downloadPdfBtn = document.getElementById("download-pdf-btn");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

// Dark mode functionality
const initTheme = () => {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.body.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);
};

const toggleTheme = () => {
  const currentTheme = document.body.getAttribute("data-theme");
  const newTheme = currentTheme === "light" ? "dark" : "light";
  document.body.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  updateThemeIcon(newTheme);
};

const updateThemeIcon = (theme) => {
  if (theme === "dark") {
    themeIcon.className = "bi bi-sun-fill";
  } else {
    themeIcon.className = "bi bi-moon-fill";
  }
};

themeToggle.addEventListener("click", toggleTheme);
initTheme();

const setLoading = (isLoading) => {
  submitBtn.disabled = isLoading;
  loadingSpinner.classList.toggle("d-none", !isLoading);
  const btnText = submitBtn.querySelector("span:last-child");
  if (isLoading) {
    btnText.textContent = "Transcribing...";
  } else {
    btnText.textContent = "Transcribe Video";
  }
};

const showAlert = (message, type = "info") => {
  statusAlert.className = `alert alert-${type}`;
  statusAlert.textContent = message;
  statusAlert.classList.remove("d-none");
  
  // Auto-hide success messages after 5 seconds
  if (type === "success") {
    setTimeout(() => {
      hideAlert();
    }, 5000);
  }
};

const hideAlert = () => {
  statusAlert.classList.add("d-none");
};

const showTranscript = (text) => {
  transcriptText.textContent = text.trim() || "No transcript returned.";
  transcriptCard.classList.remove("d-none");
  // Scroll to transcript
  transcriptCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideAlert();
  transcriptCard.classList.add("d-none");

  const videoUrl = urlInput.value.trim();
  if (!videoUrl) {
    showAlert("Please enter a valid YouTube URL.", "warning");
    return;
  }

  setLoading(true);
  try {
    const response = await fetch("/transcribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ video_url: videoUrl }),
    });

    const payload = await response.json();
    if (!response.ok || !payload.success) {
      throw new Error(payload.error || "An unexpected error occurred.");
    }

    showTranscript(payload.transcript || "No transcript found.");
    showAlert("Transcription completed successfully!", "success");
  } catch (error) {
    showAlert(error.message, "danger");
  } finally {
    setLoading(false);
  }
});

copyBtn.addEventListener("click", async () => {
  if (!transcriptText.textContent.trim()) return;
  try {
    await navigator.clipboard.writeText(transcriptText.textContent);
    const originalHTML = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="bi bi-check-circle"></i> Copied';
    copyBtn.classList.add("btn-success");
    copyBtn.classList.remove("btn-outline-primary");
    setTimeout(() => {
      copyBtn.innerHTML = originalHTML;
      copyBtn.classList.remove("btn-success");
      copyBtn.classList.add("btn-outline-primary");
    }, 2000);
  } catch {
    showAlert("Unable to copy transcript.", "warning");
  }
});

// Download as TXT
downloadTxtBtn.addEventListener("click", () => {
  const text = transcriptText.textContent.trim();
  if (!text) {
    showAlert("No transcript available to download.", "warning");
    return;
  }

  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `transcript_${new Date().getTime()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  const originalHTML = downloadTxtBtn.innerHTML;
  downloadTxtBtn.innerHTML = '<i class="bi bi-check-circle"></i> Downloaded';
  downloadTxtBtn.classList.add("btn-success");
  downloadTxtBtn.classList.remove("btn-outline-success");
  setTimeout(() => {
    downloadTxtBtn.innerHTML = originalHTML;
    downloadTxtBtn.classList.remove("btn-success");
    downloadTxtBtn.classList.add("btn-outline-success");
  }, 2000);
});

// Download as PDF
downloadPdfBtn.addEventListener("click", () => {
  const text = transcriptText.textContent.trim();
  if (!text) {
    showAlert("No transcript available to download.", "warning");
    return;
  }

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Set font and colors
    const isDark = document.body.getAttribute("data-theme") === "dark";
    doc.setFillColor(26, 31, 58); // Dark background
    doc.rect(0, 0, 210, 297, "F"); // Full page background
    
    doc.setTextColor(233, 236, 239); // Light text
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Video Transcript", 105, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(173, 181, 189); // Gray text
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 30, { align: "center" });
    
    // Add transcript text with word wrap
    doc.setTextColor(233, 236, 239);
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(text, 180);
    let y = 45;
    const pageHeight = 280;
    const lineHeight = 7;
    
    lines.forEach((line) => {
      if (y > pageHeight) {
        doc.addPage();
        doc.setFillColor(26, 31, 58);
        doc.rect(0, 0, 210, 297, "F");
        doc.setTextColor(233, 236, 239);
        y = 20;
      }
      doc.text(line, 15, y);
      y += lineHeight;
    });
    
    doc.save(`transcript_${new Date().getTime()}.pdf`);
    
    const originalHTML = downloadPdfBtn.innerHTML;
    downloadPdfBtn.innerHTML = '<i class="bi bi-check-circle"></i> Downloaded';
    downloadPdfBtn.classList.add("btn-success");
    downloadPdfBtn.classList.remove("btn-outline-danger");
    setTimeout(() => {
      downloadPdfBtn.innerHTML = originalHTML;
      downloadPdfBtn.classList.remove("btn-success");
      downloadPdfBtn.classList.add("btn-outline-danger");
    }, 2000);
  } catch (error) {
    console.error("PDF generation error:", error);
    showAlert("Failed to generate PDF. Please try again.", "danger");
  }
});

