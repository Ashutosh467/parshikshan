// ✅ IMPACT SECTION COUNTER ANIMATION (starts when visible)
document.addEventListener("DOMContentLoaded", () => {
  const counters = document.querySelectorAll(".counter");
  const impactSection = document.querySelector("#impact");
  let started = false;

  function animateCounters() {
    counters.forEach((counter) => {
      counter.innerText = "0";
      const target = +counter.getAttribute("data-target");
      const duration = 2000;
      const stepTime = 20;
      const increment = target / (duration / stepTime);

      const updateCounter = () => {
        let current = +counter.innerText;
        if (current < target) {
          counter.innerText = Math.ceil(current + increment);
          setTimeout(updateCounter, stepTime);
        } else {
          counter.innerText = target;
        }
      };
      updateCounter();
    });
  }

  if (impactSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started) {
          started = true;
          animateCounters();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(impactSection);
  }
});

// ✅ Generate Unique ID
function generateUniqueId(prefix = "USR") {
  return prefix + "-" + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// ✅ CAMERA + OCR Verification System
let videoStream;
const startBtn = document.getElementById("startCameraBtn");
const captureBtn = document.getElementById("captureBtn");
const retryBtn = document.getElementById("retryCaptureBtn");
const closeBtn = document.getElementById("idModalClose");
const video = document.getElementById("idVideo");
const canvas = document.getElementById("idCanvas");
const verifyStatus = document.getElementById("verifyStatus");

async function startCamera() {
  try {
    videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = videoStream;
    verifyStatus.textContent = "📸 Camera started. Hold your ID clearly.";
  } catch (err) {
    alert("⚠ Camera access denied!");
  }
}

function stopCamera() {
  if (videoStream) videoStream.getTracks().forEach((t) => t.stop());
}

async function captureAndVerifyID() {
  if (!video) return alert("Camera not ready!");
  const ctx = canvas.getContext("2d");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  // ✅ Capture frame
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  verifyStatus.textContent = "🔍 Scanning your ID... please wait";

  try {
    const { data } = await Tesseract.recognize(canvas, "eng");
    const extractedText = data.text.trim();
    console.log("🧾 OCR Text Detected:", extractedText);

    // ✅ Detect ID keywords
    const validKeywords = [
      "NAME",
      "COLLEGE",
      "UNIVERSITY",
      "STUDENT",
      "ROLL",
      "INSTITUTE",
      "SCHOOL",
      "ID",
    ];
    const isIDCard = validKeywords.some((word) =>
      extractedText.toUpperCase().includes(word)
    );

    if (isIDCard && extractedText.replace(/\s/g, "").length > 10) {
      verifyStatus.textContent = "✅ ID Verified Successfully! Redirecting...";

      // ✅ Save captured ID image to localStorage
      const imageData = canvas.toDataURL("image/png");
      localStorage.setItem("capturedID", imageData);

      // ✅ Optional: Send to backend (if needed)
      fetch("http://localhost:5000/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idText: extractedText,
          verifiedAt: new Date().toISOString(),
          userType: localStorage.getItem("loginType") || "guest",
        }),
      })
        .then((res) => res.json())
        .then((r) => {
          if (r.success) {
            verifyStatus.textContent = "🎉 Successfully Verified!";
            setTimeout(() => (window.location.href = "success.html"), 1500);
          } else {
            verifyStatus.textContent = "⚠ Server rejected verification.";
          }
        })
        .catch(() => {
          verifyStatus.textContent = "🎉 Verified (Offline Mode)!";
          setTimeout(() => (window.location.href = "success.html"), 1500);
        });
    } else {
      verifyStatus.textContent =
        "❌ This doesn't look like an ID card. Please hold your ID clearly.";
    }
  } catch (error) {
    verifyStatus.textContent = "⚠ OCR failed! Please retry.";
  }
}

if (startBtn) startBtn.addEventListener("click", startCamera);
if (captureBtn) captureBtn.addEventListener("click", captureAndVerifyID);
if (retryBtn)
  retryBtn.addEventListener("click", () => {
    verifyStatus.textContent = "";
  });
if (closeBtn)
  closeBtn.addEventListener("click", () => {
    stopCamera();
  });

// ✅ COMPANY SIGNUP
const companySignup = document.getElementById("companySignupBtn");
if (companySignup) {
  companySignup.addEventListener("click", () => {
    const name = document.getElementById("compSignupName").value.trim();
    const email = document.getElementById("compSignupEmail").value.trim();
    const pass = document.getElementById("compSignupPass").value.trim();
    const pass2 = document.getElementById("compSignupPass2").value.trim();

    if (!name || !email || !pass || !pass2)
      return alert("⚠ Please fill all fields");
    if (pass !== pass2) return alert("❌ Passwords do not match");

    const id = generateUniqueId("CMP");
    localStorage.setItem(
      "companyUser",
      JSON.stringify({ name, email, pass, id })
    );
    alert(`✅ Company account created!\nYour ID: ${id}`);
    document.getElementById("idModal")?.setAttribute("aria-hidden", "false");
  });
}

// ✅ COMPANY LOGIN
const companyLogin = document.getElementById("companyLoginBtn");
if (companyLogin) {
  companyLogin.addEventListener("click", () => {
    const email = document.getElementById("cEmail")?.value.trim();
    const pass = document.getElementById("cPass")?.value.trim();

    if (!email || !pass) return alert("⚠ Please enter credentials");

    localStorage.setItem("loginType", "company");
    alert("✅ Welcome back, Company!");
    document.getElementById("idModal")?.setAttribute("aria-hidden", "false");
  });
}

// ✅ COLLEGE SIGNUP
const collegeSignup = document.getElementById("collegeSignupBtn");
if (collegeSignup) {
  collegeSignup.addEventListener("click", () => {
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const pass = document.getElementById("signupPass").value.trim();
    const pass2 = document.getElementById("signupPass2").value.trim();

    if (!name || !email || !pass || !pass2)
      return alert("⚠ Please fill all fields");
    if (pass !== pass2) return alert("❌ Passwords do not match");

    const id = generateUniqueId("CLG");
    localStorage.setItem(
      "collegeUser",
      JSON.stringify({ name, email, pass, id })
    );
    alert(`✅ College account created!\nYour ID: ${id}`);
    document.getElementById("idModal")?.setAttribute("aria-hidden", "false");
  });
}

// ✅ COLLEGE LOGIN
const collegeLogin = document.getElementById("collegeLoginBtn");
if (collegeLogin) {
  collegeLogin.addEventListener("click", () => {
    const email = document.getElementById("uEmail")?.value.trim();
    const pass = document.getElementById("uPass")?.value.trim();

    if (!email || !pass) return alert("⚠ Please enter credentials");

    localStorage.setItem("loginType", "college");
    alert("✅ Welcome back, College!");
    document.getElementById("idModal")?.setAttribute("aria-hidden", "false");
  });
}

// ✅ DASHBOARD GREETING + LOGOUT
document.addEventListener("DOMContentLoaded", () => {
  const greet = document.getElementById("greetingText");
  const type = localStorage.getItem("loginType");
  if (greet && type) {
    greet.textContent =
      type === "company"
        ? "Welcome, Company Partner!"
        : "Welcome, College Representative!";
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("loginType");
      alert("👋 Logged out successfully!");
      window.location.href = "index.html";
    });
  }
});
