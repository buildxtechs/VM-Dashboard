export const downloadTemplate = (name) => {
    const templates = {
        Main: {
            headers: [
                "IP", "Application Name", "APM ID", "Scan Type", "IP_DNS", "DNS", "NetBIOS", "Tracking Method", "OS",
                "IP Status", "Unique id", "Vulnerability Name", "Vuln Status", "Env", "Past due", "Type", "Risk Rating",
                "Port", "Protocol", "FQDN", "SSL", "First Found date", "Last Detected", "Times Detected",
                "Date Last Fixed", "First Reopened", "Last Reopened", "Times Reopened", "CVE ID", "Vendor Reference",
                "Bugtraq ID", "Threat", "Impact", "Recommendation", "Exploitability", "Results", "PCI Vuln",
                "Ticket State", "Instance", "Category", "QDS", "ARS", "ACS", "TruRisk Score", "IF or PCI",
                "Source", "SLA", "Vulnerability Age", "App Owner", "Organization", "Remediation Team Scope"
            ],
            sample: [
                "10.0.0.1", "Core Banking App", "APM-12345", "Qualys VM", "10.0.0.1", "bank-host.internal", "BANKHOST",
                "IP", "Linux", "Active", "ID-99999", "SSL Certificate Expired", "Open", "Prod", "No",
                "Infrastructure", "Critical", "443", "TCP", "bank.com", "Yes", "2024-01-01", "2024-02-23", "5",
                "", "", "", "0", "CVE-2024-1234", "REV-01", "123456", "High impact threat",
                "Data leakage", "Update cert", "High", "Cert expired on 443", "Yes", "Open", "Inst-01",
                "Encryption", "80", "90", "70", "85", "IF", "Scanner", "30", "52", "John Doe", "IT Infrastructure", "Security Team"
            ]
        },
        Mail: {
            headers: [
                "APMID", "App Owners", "App Name", "Status of Mail", "Folders Link", "Initial Mail Date",
                "Response For Initial", "Follow-up 1"
            ],
            sample: [
                "APM-12345", "John Doe", "Core Banking App", "Sent", "http://sharepoint.com/vuln",
                "2024-02-01", "Pending", "2024-02-15"
            ]
        }
    };

    const template = templates[name];
    if (!template) return;

    const csvContent = [
        template.headers.join(','),
        template.sample.join(',')
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${name}_Template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
