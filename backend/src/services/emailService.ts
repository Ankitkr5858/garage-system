import { transporter, emailConfig } from '../config/email.js';

export class EmailService {
  async sendParkingConfirmation(
    email: string,
    vehicleNo: string,
    slotNumber: string,
    floor: string,
    entryTime: Date
  ): Promise<void> {
    const mailOptions = {
      from: emailConfig.from,
      to: email,
      subject: 'Vehicle Parked - Confirmation',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Vehicle Parked Successfully</h2>
          <p>Your vehicle has been parked in our garage.</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Vehicle Number:</strong> ${vehicleNo}</p>
            <p><strong>Slot Number:</strong> ${slotNumber}</p>
            <p><strong>Floor:</strong> ${floor}</p>
            <p><strong>Entry Time:</strong> ${entryTime.toLocaleString()}</p>
          </div>
          <p style="color: #6b7280; font-size: 14px;">Please keep this information for reference when exiting.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
  }

  async sendReservationConfirmation(
    email: string,
    reservedFor: string,
    slotNumber: string,
    floor: string
  ): Promise<void> {
    const mailOptions = {
      from: emailConfig.from,
      to: email,
      subject: 'Parking Slot Reserved',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #059669;">Slot Reserved Successfully</h2>
          <p>A parking slot has been reserved for you.</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Reserved For:</strong> ${reservedFor}</p>
            <p><strong>Slot Number:</strong> ${slotNumber}</p>
            <p><strong>Floor:</strong> ${floor}</p>
          </div>
          <p style="color: #6b7280; font-size: 14px;">This slot is exclusively reserved for your use.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
  }

  async sendViolationAlert(
    adminEmail: string,
    vehicleNo: string,
    slotNumber: string,
    floor: string,
    reservedFor: string
  ): Promise<void> {
    const mailOptions = {
      from: emailConfig.from,
      to: adminEmail,
      subject: 'ALERT: Unauthorized Parking in Reserved Slot',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">Parking Violation Alert</h2>
          <p>A non-reserved vehicle has parked in a reserved slot.</p>
          <div style="background-color: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
            <p><strong>Vehicle Number:</strong> ${vehicleNo}</p>
            <p><strong>Slot Number:</strong> ${slotNumber}</p>
            <p><strong>Floor:</strong> ${floor}</p>
            <p><strong>Reserved For:</strong> ${reservedFor}</p>
            <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
          </div>
          <p style="color: #991b1b;">Please take immediate action to resolve this violation.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
  }

  async sendExitConfirmation(
    email: string,
    vehicleNo: string,
    duration: number,
    amount: number
  ): Promise<void> {
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;

    const mailOptions = {
      from: emailConfig.from,
      to: email,
      subject: 'Vehicle Exit - Payment Summary',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Thank You for Using Our Garage</h2>
          <p>Your vehicle has exited our garage.</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Vehicle Number:</strong> ${vehicleNo}</p>
            <p><strong>Duration:</strong> ${hours}h ${minutes}m</p>
            <p><strong>Amount:</strong> ₹${amount.toFixed(2)}</p>
          </div>
          <p style="color: #6b7280; font-size: 14px;">We hope to see you again soon!</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
  }
}

export default new EmailService();
