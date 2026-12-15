controladdin "ADY KYC Viewer"
{
    RequestedHeight = 720;
    MinimumHeight = 480;
    VerticalStretch = true;
    VerticalShrink = true;
    HorizontalStretch = true;
    HorizontalShrink = true;
    Scripts = 'src/ControlAddin/kyc-host.js';
    StartupScript = 'src/ControlAddin/startup.js';
    StyleSheets = 'src/ControlAddin/kyc-host.css';

    // Raised by startup.js once the add-in DOM is ready.
    event ControlReady();
    // Raised when the web app posts { type: "caseStatusChanged" }.
    event CaseStatusChanged(CaseNo: Text; NewStatus: Text);
    // Raised when the web app posts { type: "caseCreated" }.
    event CaseCreated(CaseNo: Text; CustomerName: Text);

    procedure SetUrl(Url: Text);
    procedure OpenCase(CaseNo: Text);
    procedure Navigate(PageName: Text);
}
