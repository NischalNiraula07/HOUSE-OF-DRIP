const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

// Initialize transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Email templates directory
const templatesDir = path.join(__dirname, '../templates');

/**
 * Load and compile email template
 */
const loadTemplate = (templateName, variables = {}) => {
  try {
    const templatePath = path.join(templatesDir, `${templateName}.html`);
    let html = fs.readFileSync(templatePath, 'utf-8');

    // Replace variables in template
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      html = html.replace(regex, value || '');
    });

    return html;
  } catch (error) {
    console.error(`Error loading template ${templateName}:`, error.message);
    return null;
  }
};

/**
 * Send order confirmation email
 */
const sendOrderConfirmation = async (user, order) => {
  try {
    const orderItems = order.items
      .map(item => `<li>${item.productName} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</li>`)
      .join('');

    const html = loadTemplate('order-confirmation', {
      customerName: user.name,
      orderNumber: order._id,
      orderDate: new Date(order.createdAt).toLocaleDateString(),
      items: orderItems,
      subtotal: order.subtotal.toFixed(2),
      shipping: order.shippingCost.toFixed(2),
      tax: order.tax.toFixed(2),
      total: order.totalAmount.toFixed(2),
      trackingUrl: `${process.env.FRONTEND_URL}/orders/${order._id}`,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@hod.com'
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Order Confirmation - #${order._id}`,
      html
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Order confirmation sent to ${user.email}`);
    return { success: true, message: 'Order confirmation sent' };
  } catch (error) {
    console.error('Error sending order confirmation:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send password reset email
 */
const sendPasswordReset = async (user, resetToken) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${user.email}`;

    const html = loadTemplate('password-reset', {
      userName: user.name,
      resetLink: resetUrl,
      expiryTime: '24 hours',
      supportEmail: process.env.SUPPORT_EMAIL || 'support@hod.com'
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Password Reset Request - HOD',
      html
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Password reset email sent to ${user.email}`);
    return { success: true, message: 'Password reset email sent' };
  } catch (error) {
    console.error('Error sending password reset email:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send welcome email (new user signup)
 */
const sendWelcomeEmail = async (user) => {
  try {
    const html = loadTemplate('welcome', {
      userName: user.name,
      userEmail: user.email,
      dashboardUrl: `${process.env.FRONTEND_URL}/account`,
      shopUrl: `${process.env.FRONTEND_URL}/store`,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@hod.com'
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Welcome to HOD - Your Account is Ready!',
      html
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${user.email}`);
    return { success: true, message: 'Welcome email sent' };
  } catch (error) {
    console.error('Error sending welcome email:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send shipping notification
 */
const sendShippingNotification = async (user, order, trackingNumber) => {
  try {
    const html = loadTemplate('shipping-notification', {
      customerName: user.name,
      orderNumber: order._id,
      trackingNumber: trackingNumber || 'N/A',
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      trackingUrl: `${process.env.FRONTEND_URL}/orders/${order._id}`,
      supportEmail: process.env.SUPPORT_EMAIL || 'support@hod.com'
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Your Order #${order._id} Has Shipped!`,
      html
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Shipping notification sent to ${user.email}`);
    return { success: true, message: 'Shipping notification sent' };
  } catch (error) {
    console.error('Error sending shipping notification:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send order cancellation email
 */
const sendOrderCancellation = async (user, order, reason) => {
  try {
    const html = loadTemplate('order-cancellation', {
      customerName: user.name,
      orderNumber: order._id,
      orderDate: new Date(order.createdAt).toLocaleDateString(),
      reason: reason || 'No reason provided',
      refundAmount: order.totalAmount.toFixed(2),
      refundTimeline: '5-7 business days',
      supportEmail: process.env.SUPPORT_EMAIL || 'support@hod.com'
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Order Cancelled - #${order._id}`,
      html
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Order cancellation email sent to ${user.email}`);
    return { success: true, message: 'Order cancellation email sent' };
  } catch (error) {
    console.error('Error sending order cancellation email:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send notification email (general)
 */
const sendNotification = async (to, subject, template, variables = {}) => {
  try {
    const html = loadTemplate(template, variables);

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Notification sent to ${to}`);
    return { success: true, message: 'Notification sent' };
  } catch (error) {
    console.error('Error sending notification:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Verify email configuration
 */
const verifyConnection = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email service is configured correctly');
    return true;
  } catch (error) {
    console.error('❌ Email service configuration error:', error.message);
    return false;
  }
};

module.exports = {
  sendOrderConfirmation,
  sendPasswordReset,
  sendWelcomeEmail,
  sendShippingNotification,
  sendOrderCancellation,
  sendNotification,
  verifyConnection,
  loadTemplate,
  transporter
};
