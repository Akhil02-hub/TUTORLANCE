import type { Settings } from '../src/types'

export const defaults: Settings = {
  brand: {
    name: 'Tutorlane',
    legalName: '',
    domain: '',
    email: '',
    whatsapp: '',
    logo: '',
    socials: { Instagram: '', LinkedIn: '', Facebook: '', YouTube: '', X: '' },
    seoTitle: '{{brand}} — Tutor & Coaching Institute Management Software',
    seoDescription:
      'Explore {{brand}} for tutors and coaching institutes. Manage students, attendance, fees, reminders and admissions in one place. Try the interactive tour or request a free demo.',
  },
  copy: {
    eyebrow: 'Tutor Management Software',
    headline: 'Run Your Coaching Business. Not Just',
    accent: 'Your Classes.',
    intro:
      'One powerful platform to manage students, attendance, fees, admissions and everyday institute operations — all in one place.',
    problem: 'Still Managing Your Institute Across Multiple Apps?',
    solution: 'Bring Everything Together. Work Smarter.',
    featureHeading: 'One platform for your teaching day.',
    demoHeading: 'Experience Your Institute Management System.',
    stepsHeading: 'From choosing a plan to your first class.',
    priceHeading: 'Simple Plans. Powerful Institute Management.',
    pricingNote:
      'Ask for a quote to confirm the price, billing schedule, included features and any setup charges before you choose.',
    benefitsHeading: 'Built to Make Institute Management Easier.',
    aboutHeading: 'Helping Tutors Build Better-Managed Institutes.',
    aboutBody:
      'A tutor’s day rarely ends with the last class. There are attendance records to update, payments to check and new enquiries to follow up on. We created {{brand}} to bring that work into one place.\n\nOur mission is to make useful technology accessible to independent tutors and coaching teams. We focus on clear records, straightforward workflows and a helping hand with setup, so the software fits your teaching day.',
    faqHeading: 'Frequently asked questions.',
    closingHeading: 'Your Institute Deserves a Smarter Way to Work.',
    closingBody: 'Take the next step towards more organised institute management.',
    contactHeading: 'Book a free demo.',
    contactBody:
      'Tell us a little about your institute. Our team will get in touch to arrange a walkthrough and answer your questions.',
    footer:
      'One platform to manage students, attendance, fees and admissions for tutors and coaching institutes.',
  },
  comparisons: [
    { title: 'Manual attendance registers', detail: 'Daily attendance by student' },
    { title: 'Fees spread across spreadsheets', detail: 'Payments and dues in one view' },
    { title: 'Missed payment follow-ups', detail: 'Automated fee reminders' },
    { title: 'Student information scattered across apps', detail: 'Organised student profiles' },
    { title: 'Admission enquiries lost in chats', detail: 'A clear record of every enquiry' },
    { title: 'Hours spent compiling updates', detail: 'Reports built from your records' },
  ],
  features: [
    { title: 'Student Management', detail: 'Maintain organised student profiles and academic information.' },
    { title: 'Smart Attendance', detail: 'Track daily attendance and monitor student participation.' },
    { title: 'Fee Management', detail: 'Manage fee records, dues and payment status in one view.' },
    {
      title: 'Automated Reminders',
      detail: 'Stay on top of fee follow-ups with reminders through supported notification channels.',
    },
    {
      title: 'Admissions and Enquiries',
      detail: 'Organise new enquiries, follow-ups and student admissions.',
    },
    {
      title: 'Reports and Analytics',
      detail: 'Understand student activity, fee collection and institute performance.',
    },
  ],
  steps: [
    { title: 'Choose Your Plan.', detail: 'Find the package that suits your institute.' },
    { title: 'Get Your Setup.', detail: 'We help configure your institute on the platform.' },
    {
      title: 'Manage Everything.',
      detail: 'Start managing students, attendance, fees and operations from one platform.',
    },
  ],
  benefits: [
    'Everything organised in one system',
    'Less repetitive administration',
    'A clearer view of student records',
    'Easier fee tracking',
    'More organised admissions',
    'Convenient access to business information',
  ],
  plans: [
    {
      id: 'basic',
      title: 'Basic',
      description: 'Start with what you need for your classes.',
      price: '',
      billing: '',
      setup: '',
      features: [],
      terms: '',
      recommended: false,
    },
    {
      id: 'professional',
      title: 'Professional',
      description: 'Discuss the daily needs of your teaching team.',
      price: '',
      billing: '',
      setup: '',
      features: [],
      terms: '',
      recommended: false,
    },
    {
      id: 'growth',
      title: 'Growth',
      description: 'Plan for the next stage of your institute.',
      price: '',
      billing: '',
      setup: '',
      features: [],
      terms: '',
      recommended: false,
    },
  ],
  faqs: [
    {
      question: 'What is this software?',
      answer:
        '{{brand}} brings student records, attendance, fees, reminders, admission enquiries and reports into one management platform. The product tour on this page uses fictional data so you can explore these workflows.',
    },
    {
      question: 'Who can use this platform?',
      answer:
        'It’s designed for independent tutors, coaching centres and institute owners who manage students and classes.',
    },
    {
      question: 'Do I need technical knowledge?',
      answer:
        'You can explore the tour without any technical setup. We help configure your institute when you choose a plan, and you can ask to see specific tasks during your demo.',
    },
    {
      question: 'How do I get started?',
      answer:
        'Request a free demo or enquire about a plan. Share how many students you teach and what you want to manage. We’ll discuss the options with you before setup.',
    },
    {
      question: 'Which pricing plan should I choose?',
      answer:
        'Consider your student count, daily tasks and budget. Ask for a comparison of the features and full cost of each package for your institute.',
    },
    {
      question: 'Is there an additional setup fee?',
      answer:
        'Check the setup details on your selected plan or request a quote. Confirm any one-time charges with our team before subscribing.',
    },
    {
      question: 'Can I upgrade my plan?',
      answer:
        'Contact us with your current plan and the changes you need. Please confirm availability, cost and the effective date with the team before making a change.',
    },
    {
      question: 'How does customer support work?',
      answer:
        'Use Help and Support to send your question. Include your institute name and a description of the issue, but leave out passwords and student records. Ask our team about the support arrangements for your plan.',
    },
    {
      question: 'How is my information protected?',
      answer:
        'Website enquiries are saved on the server and the owner inbox requires a sign-in. The public tour uses fictional data. For details about how the software handles your institute’s records, ask our team before sharing any student data.',
    },
    {
      question: 'Can I book a demonstration before purchasing?',
      answer:
        'Yes. Request a free demo and include a preferred time if you like. Our team will contact you to confirm a time. A demo request does not start a subscription.',
    },
  ],
  policies: {
    privacy: {
      reviewed: false,
      date: '',
      text: `This notice describes how {{company}} handles personal information on the {{brand}} marketing website. It does not set out the terms for student records held inside the subscription software.

## Information we collect
When you make an enquiry, we collect the details you enter. These can include your name, mobile number, email, institute, student count, plan interest, requested time and message. We record the type and time of the enquiry, follow-up notes and its progress. Please do not include individual student details, passwords or financial information.

Our server processes request information such as your IP address to deliver pages and limit spam. We keep daily aggregate counts of page views and interactions with the tour, pricing, enquiry and contact links. The counter does not store individual visitor profiles, IP addresses or advertising identifiers.

## How information is used
We use your enquiry to respond, arrange a demonstration, discuss pricing or provide support. Aggregate counts help us understand how people use the website and where to improve it. We do not take payments on this website.

## Sharing and external services
The website owner and service providers involved in hosting and operating the site may need access to stored information. We may also have to share information where the law requires it. The enquiry form saves your request in our own lead inbox. If you choose a social, email or WhatsApp link, that service’s privacy terms apply when you use it.

## Retention and security
Enquiries remain in the inbox until the owner removes them. The owner can export and delete records. Ask us for current retention arrangements, including backups. The owner area requires authentication and sessions expire. No storage or transmission method can guarantee absolute security.

## Your choices
Contact us to ask about information we hold about you, request a correction or deletion, or object to further follow-up. We may need to verify your identity. Your rights depend on applicable law. Use the contact link below for privacy questions.`,
    },
    terms: {
      reviewed: false,
      date: '',
      text: `These terms concern the {{brand}} marketing website operated by {{company}}. Please review the written subscription offer for the terms governing any purchase of the software.

## Website use
Use the site to learn about the product, explore sample workflows and send genuine enquiries. Do not interfere with the site, access another person’s information, submit spam or provide information you are not authorised to share.

## The service and preview
The platform helps tutors and coaching institutes manage day-to-day operations. The interactive preview is an illustration with fictional records, not a live institute account. Changes made in the preview are local to the page. No payments are taken and no student notifications are sent through it.

## Subscriptions and payment
A demo request or package enquiry does not create a subscription or a payment obligation. Confirm included features, price, taxes, billing period, any setup fee, renewal, support and cancellation terms in your written offer before purchasing. The site does not take card details or process payments.

## Permitted use and limitations
Website text, designs and software previews are provided for evaluating the service. Please obtain permission before reusing them commercially. We aim for accurate descriptions, but the tour is not a guarantee of results, uninterrupted availability or a particular configuration. Nothing in these terms removes any rights you have under applicable law.

## Questions
Contact us about any aspect of the service or the terms before proceeding.`,
    },
    refund: {
      reviewed: false,
      date: '',
      text: `A free demonstration or pricing enquiry on this site does not create a paid subscription. There is no payment on this website to cancel or refund.

## Before you purchase
Paid subscription refund and cancellation rules have not yet been published here. Please request the applicable written terms from {{company}} before making a payment. Confirm the cancellation method, notice period, renewal date, any charges and how fees already paid will be treated.

## Existing subscriptions
Refer to the terms supplied with your order. If you need help with a cancellation or refund request, contact the team with your institute name and order reference. Do not send payment credentials. Submitting an enquiry does not itself cancel a plan or approve a refund.

## Your rights
Any rights provided by applicable law continue to apply.`,
    },
    cookies: {
      reviewed: false,
      date: '',
      text: `This page explains how {{company}} uses cookies and related technologies on the {{brand}} marketing website.

## Essential cookies
You do not need to accept a cookie to browse the public pages or try the tour. An essential, HTTP-only session cookie named owner_session keeps a signed-in site owner authenticated in the administration area. It expires after 12 hours or is invalidated when the owner signs out.

## Analytics and optional tracking
The website counts page views and selected interactions in aggregate on its own server. These counters do not set analytics cookies or use persistent visitor IDs. The website does not set advertising cookies, use tracking pixels or load third-party analytics scripts.

## External links
If you follow links to social networks or a messaging service, that destination may use its own cookies. Its policies and settings apply there.

## Your choices
You can block or remove cookies in your browser settings. Blocking essential cookies will prevent the owner area from staying signed in. Contact us if you have questions about this policy.`,
    },
  },
}
