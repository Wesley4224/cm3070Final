const nodemailer = require('nodemailer');
const pug = require('pug');
const htmlToText = require('html-to-text');
const Transport = require('nodemailer-brevo-transport');

class EmailOptions {
  constructor(recipient, link) {
    this.destination = recipient.email;
    this.link = link;
    this.sender = `Wesley Chan <${process.env.EMAIL_FROM}>`;
    this.userName = recipient.displayName;
  }

  createNewTransport(mailInfo) {
    const transporterInfo = nodemailer.createTransport(
      new Transport({
        apiKey: process.env.BREVO_API_KEY,
      }),
    );

    return transporterInfo.sendMail(mailInfo);
  }

  template(fileName, message) {
    const html = pug.renderFile(
      `${__dirname}/../views/emailViews/${fileName}.pug`,
      {
        name: this.userName,
        url: this.link,
        message,
      },
    );

    const mailOp = {
      from: 'chanwesley422@gmail.com',
      to: this.destination,
      subject: message,
      html,
      text: htmlToText.convert(html),
    };

    return mailOp;
  }

  async sendMailAPI() {
    const mailOp = {
      from: 'API Email reset',
      to: this.destination,
      subject: 'Password reset from API',
      text: `Submit a patch request to: ${this.link} in order to reset your password`,
    };

    await this.createNewTransport(mailOp);
  }

  async sendGreetings() {
    const mail = this.template('emailGreetings', 'Thank you for signing up');
    await this.createNewTransport(mail);
  }

  async sendPasswordReset() {
    const mail = this.template(
      'emailPasswordReset',
      'Click here to reset your password',
    );
    await this.createNewTransport(mail);
  }

  async sendGoodbye() {
    const mail = this.template('emailGoodbye', 'We are sorry to see you go');
    await this.createNewTransport(mail);
  }
}

module.exports = EmailOptions;
