pageextension 50100 "ADY Customer Card KYC" extends "Customer Card"
{
    actions
    {
        addlast(processing)
        {
            action(ADYOpenKyc)
            {
                ApplicationArea = All;
                Caption = 'KYC Workspace';
                ToolTip = 'Open the KYC / customer due diligence workspace.';
                Image = CheckList;

                trigger OnAction()
                var
                    KycWorkspace: Page "ADY KYC Workspace";
                begin
                    // Demo mapping: open the matching mock case. Replace with a lookup on your KYC table.
                    KycWorkspace.SetStartCase('KYC-000124');
                    KycWorkspace.Run();
                end;
            }
        }
    }
}
