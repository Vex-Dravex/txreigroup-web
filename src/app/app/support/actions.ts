"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function submitSupportRequest(formData: FormData) {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    const subject = String(formData.get("subject") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const name = String(formData.get("name") || "").trim();

    if (!message || !subject || !email) {
        throw new Error("Missing required fields");
    }

    // Store in support_requests table
    const { error: dbError } = await supabase.from("support_requests").insert({
        user_id: user?.id || null,
        name,
        email,
        category,
        subject,
        message,
        status: "open",
    });

    if (dbError) {
        console.error("Failed to store support request:", dbError);
    }

    // Send email via Resend
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
        try {
            const res = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${resendKey}`,
                },
                body: JSON.stringify({
                    from: "HTX REI Group Support <noreply@htxreigroup.com>",
                    to: ["support@htxreigroup.com"],
                    reply_to: email,
                    subject: `[${category.toUpperCase()}] ${subject}`,
                    html: `
                        <div style="font-family: sans-serif; max-width: 600px;">
                            <h2 style="color: #7c3aed;">New Support Request</h2>
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr><td style="padding: 8px; font-weight: bold; color: #666;">From</td><td style="padding: 8px;">${name} (${email})</td></tr>
                                <tr><td style="padding: 8px; font-weight: bold; color: #666;">Category</td><td style="padding: 8px;">${category}</td></tr>
                                <tr><td style="padding: 8px; font-weight: bold; color: #666;">Subject</td><td style="padding: 8px;">${subject}</td></tr>
                                <tr><td style="padding: 8px; font-weight: bold; color: #666;">User ID</td><td style="padding: 8px;">${user?.id || "anonymous"}</td></tr>
                            </table>
                            <div style="margin-top: 16px; padding: 16px; background: #f4f4f5; border-radius: 8px;">
                                <p style="margin: 0; white-space: pre-wrap;">${message}</p>
                            </div>
                        </div>
                    `,
                }),
            });

            if (!res.ok) {
                console.error("Resend email failed:", await res.text());
            }
        } catch (emailErr) {
            console.error("Failed to send support email:", emailErr);
        }
    } else {
        console.warn("RESEND_API_KEY not set — support email not sent, but ticket was stored.");
    }

    return {
        success: true,
        message: "Your support request has been sent successfully. Our team will get back to you soon."
    };
}
