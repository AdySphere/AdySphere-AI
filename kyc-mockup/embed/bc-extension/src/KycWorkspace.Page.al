page 50100 "ADY KYC Workspace"
{
    Caption = 'KYC Workspace';
    PageType = Card;
    ApplicationArea = All;
    UsageCategory = Tasks;
    Editable = false;

    layout
    {
        area(Content)
        {
            usercontrol(KYC; "ADY KYC Viewer")
            {
                ApplicationArea = All;

                trigger ControlReady()
                begin
                    // ?embed=1 hides the web app's own top bar so BC's chrome is used.
                    CurrPage.KYC.SetUrl(KycAppUrlLbl + '?embed=1' + StartHash);
                end;

                trigger CaseStatusChanged(CaseNo: Text; NewStatus: Text)
                begin
                    Message(StatusChangedMsg, CaseNo, NewStatus);
                    // Real implementation: update Customer."Blocked" / a KYC status field here.
                end;

                trigger CaseCreated(CaseNo: Text; CustomerName: Text)
                begin
                    Message(CaseCreatedMsg, CaseNo, CustomerName);
                end;
            }
        }
    }

    var
        // Live MVP demo on Vercel. Swap for your Lovable URL if you move hosts (must allow being framed).
        KycAppUrlLbl: Label 'https://adysphere-kyc-mockup.vercel.app/', Locked = true;
        StatusChangedMsg: Label 'KYC case %1 is now %2.', Comment = '%1 = case no., %2 = status';
        CaseCreatedMsg: Label 'KYC case %1 created for %2.', Comment = '%1 = case no., %2 = customer';
        StartHash: Text;

    procedure SetStartCase(CaseNo: Text)
    begin
        StartHash := '#/cases/' + CaseNo;
    end;
}
