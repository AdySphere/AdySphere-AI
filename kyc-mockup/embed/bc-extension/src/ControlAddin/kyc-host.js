// Bridge between Business Central (AL) and the AdySphere KYC web app (iframe).
var kycFrame = null;
var kycOrigin = "*";

function post(type, payload) {
  if (kycFrame && kycFrame.contentWindow) {
    kycFrame.contentWindow.postMessage({ target: "adysphere-kyc", type: type, payload: payload }, kycOrigin);
  }
}

function SetUrl(url) {
  var host = document.getElementById("controlAddIn");
  host.innerHTML = "";
  try { kycOrigin = new URL(url).origin; } catch (e) { kycOrigin = "*"; }
  kycFrame = document.createElement("iframe");
  kycFrame.src = url;
  kycFrame.title = "AdySphere KYC";
  kycFrame.allow = "clipboard-write";
  host.appendChild(kycFrame);
}

function OpenCase(caseNo) { post("openCase", { no: caseNo }); }
function Navigate(pageName) { post("navigate", { page: pageName }); }

window.addEventListener("message", function (e) {
  var d = e.data;
  if (!d || d.source !== "adysphere-kyc") return;
  if (kycOrigin !== "*" && e.origin !== kycOrigin) return;
  if (d.type === "caseStatusChanged") {
    Microsoft.Dynamics.NAV.InvokeExtensibilityMethod("CaseStatusChanged", [d.payload.no, d.payload.status]);
  } else if (d.type === "caseCreated") {
    Microsoft.Dynamics.NAV.InvokeExtensibilityMethod("CaseCreated", [d.payload.no, d.payload.name]);
  }
});
