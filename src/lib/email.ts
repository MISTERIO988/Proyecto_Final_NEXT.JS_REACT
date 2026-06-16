import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.MAIL_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.MAIL_USERNAME,
    pass: process.env.MAIL_PASSWORD,
  },
});

const defaultFrom = `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM_ADDRESS}>`;

export async function sendWelcomeEmail(user: { name: string, email: string }, plainPassword?: string, verifyToken?: string) {
  const verifyLink = verifyToken ? `${process.env.NEXTAUTH_URL}/api/auth/verify?token=${verifyToken}&email=${encodeURIComponent(user.email)}` : `${process.env.NEXTAUTH_URL}/login`;

  const mailOptions = {
    from: defaultFrom,
    to: user.email,
    subject: '¡Bienvenido a Tienda Deportiva!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #1e293b; border-radius: 10px; overflow: hidden; background-color: #ffffff;">
        <div style="background-color: #0a0f1c; padding: 24px; text-align: center; border-bottom: 2px solid #1e293b;">
          <h1 style="color: white; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;">¡Bienvenido, ${user.name}!</h1>
        </div>
        <div style="padding: 20px; background-color: #f8fafc;">
          <p style="font-size: 16px; color: #334155;">Gracias por registrarte en nuestra tienda. Estamos emocionados de tenerte con nosotros.</p>
          ${plainPassword ? `
          <div style="background-color: #fff; padding: 15px; border-radius: 8px; border: 1px dashed #cbd5e1; margin: 20px 0;">
            <p style="margin: 0 0 10px 0; color: #64748b; font-size: 14px;">Tus credenciales de acceso:</p>
            <p style="margin: 0; font-weight: bold; color: #0f172a;">Correo: ${user.email}</p>
            <p style="margin: 5px 0 0 0; font-weight: bold; color: #0f172a;">Contraseña: ${plainPassword}</p>
          </div>
          <p style="font-size: 14px; color: #ef4444;">Por seguridad, te recomendamos cambiar tu contraseña una vez inicies sesión.</p>
          ` : ''}
          <div style="text-align: center; margin-top: 30px;">
            ${verifyToken ? `
              <p style="font-size: 16px; color: #334155; margin-bottom: 20px;">Para poder iniciar sesión, necesitas verificar tu correo electrónico haciendo clic en el siguiente botón:</p>
              <a href="${verifyLink}" style="background-color: #0f172a; color: white; padding: 14px 28px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">Confirmar mi Cuenta</a>
            ` : `
              <a href="${verifyLink}" style="background-color: #0f172a; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">Iniciar Sesión</a>
            `}
          </div>
        </div>
        <div style="background-color: #0a0f1c; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8;">
          © ${new Date().getFullYear()} Tienda Deportiva. Todos los derechos reservados.
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Correo de bienvenida enviado a ${user.email}`);
  } catch (error) {
    console.error("Error al enviar el correo de bienvenida:", error);
  }
}

export async function sendReceiptEmail(
  user: { name: string, email: string }, 
  orderId: string | number, 
  items: any[], 
  total: number,
  descuento: number = 0,
  cuponCodigo: string | null = null
) {
  const formatter = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  });

  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 12px 10px; border-bottom: 1px solid #e2e8f0; color: #334155;">${item.nombre}</td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #e2e8f0; text-align: center; color: #64748b; font-weight: bold;">${item.cantidad}</td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #e2e8f0; text-align: right; color: #0f172a; font-weight: bold;">${formatter.format(item.precio * item.cantidad)}</td>
    </tr>
  `).join('');

  const mailOptions = {
    from: defaultFrom,
    to: user.email,
    subject: `Comprobante de Compra - Orden #${orderId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #1e293b; border-radius: 10px; overflow: hidden; background-color: #ffffff;">
        <div style="background-color: #0a0f1c; padding: 24px; text-align: center; border-bottom: 2px solid #1e293b;">
          <h1 style="color: white; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;">¡Gracias por tu compra!</h1>
        </div>
        <div style="padding: 20px; background-color: #ffffff;">
          <p style="font-size: 16px; color: #334155;">Hola <strong>${user.name}</strong>,</p>
          <p style="font-size: 16px; color: #334155;">Hemos procesado tu pago exitosamente. A continuación encontrarás el resumen de tu orden <strong>#${orderId}</strong>.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px;">
            <thead>
              <tr style="background-color: #f8fafc;">
                <th style="padding: 10px; text-align: left; color: #475569; border-bottom: 2px solid #e2e8f0;">Producto</th>
                <th style="padding: 10px; text-align: center; color: #475569; border-bottom: 2px solid #e2e8f0;">Cant.</th>
                <th style="padding: 10px; text-align: right; color: #475569; border-bottom: 2px solid #e2e8f0;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
            <tfoot>
              ${descuento > 0 ? `
              <tr>
                <td colspan="2" style="padding: 10px; text-align: right; font-size: 14px; color: #64748b;">Subtotal:</td>
                <td style="padding: 10px; text-align: right; font-size: 14px; color: #0a0f1c;">${formatter.format(total + descuento)}</td>
              </tr>
              <tr>
                <td colspan="2" style="padding: 10px; text-align: right; font-size: 14px; color: #10b981; font-weight: bold;">Descuento ${cuponCodigo ? `(Cupón: ${cuponCodigo})` : ''}:</td>
                <td style="padding: 10px; text-align: right; font-size: 14px; color: #10b981; font-weight: bold;">-${formatter.format(descuento)}</td>
              </tr>
              ` : ''}
              <tr>
                <td colspan="2" style="padding: 20px 10px; text-align: right; font-weight: bold; font-size: 16px; color: #64748b;">Total Pagado (IVA Incluido):</td>
                <td style="padding: 20px 10px; text-align: right; font-weight: black; font-size: 20px; color: #0a0f1c;">${formatter.format(total)}</td>
              </tr>
            </tfoot>
          </table>
          
          <p style="margin-top: 30px; font-size: 14px; color: #64748b; text-align: center;">
            Tu pedido será procesado y enviado pronto. ¡Esperamos que disfrutes tus productos!
          </p>
        </div>
        <div style="background-color: #0a0f1c; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8;">
          © ${new Date().getFullYear()} Tienda Deportiva. Todos los derechos reservados.
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Comprobante de compra enviado a ${user.email} (Orden #${orderId})`);
  } catch (error) {
    console.error("Error al enviar el comprobante:", error);
  }
}
