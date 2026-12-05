export const getInitials = (name: string) => {
    if (!name) return "?";
    return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .substring(0, 2);
};

export const getMemberColor = (email: string) => {
    if (!email) return "primary";

    const domains = [
        { domain: "gmail.com", color: "error" },
        { domain: "yahoo.com", color: "warning" },
        { domain: "outlook.com", color: "info" },
        { domain: "hotmail.com", color: "secondary" },
    ];

    const emailDomain = email.split("@")[1]?.toLowerCase();
    const domainConfig = domains.find((d) => d.domain === emailDomain);

    return domainConfig?.color || "primary";
};
