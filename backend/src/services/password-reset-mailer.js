import nodemailer from "nodemailer";

export function createPasswordResetMailer(environment = process.env) {
  const host = environment.SMTP_HOST?.trim();
  const portValue = environment.SMTP_PORT?.trim();
  const username = environment.SMTP_USER?.trim();
  const password = environment.SMTP_PASS;
  const from = environment.SMTP_FROM?.trim();
  const configured = Boolean(host || portValue || username || password || from);

  if (!configured) {
    return null;
  }

  const port = Number(portValue);
  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !from ||
    Boolean(username) !== Boolean(password)
  ) {
    throw new Error("Configuration SMTP incomplète ou invalide");
  }

  const publicAppUrl = new URL(
    environment.PUBLIC_APP_URL || "http://localhost:4200",
  );
  if (!["http:", "https:"].includes(publicAppUrl.protocol)) {
    throw new Error("PUBLIC_APP_URL doit utiliser HTTP ou HTTPS");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: environment.SMTP_SECURE === "true",
    ...(username ? { auth: { user: username, pass: password } } : {}),
  });

  return {
    publicAppUrl,
    async sendPasswordResetEmail({ email, name, resetUrl }) {
      await transporter.sendMail({
        from,
        to: email,
        subject: "Réinitialisation de votre mot de passe",
        text: [
          `Bonjour ${name},`,
          "",
          "Une demande de réinitialisation du mot de passe de votre compte Guitar Practice Cloud a été reçue.",
          "Utilisez ce lien dans les 30 minutes pour choisir un nouveau mot de passe :",
          resetUrl,
          "",
          "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.",
        ].join("\n"),
      });
    },
  };
}
