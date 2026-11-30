import { Language } from './i18n';

interface AbsenteeNotificationProps {
  parentPhone: string;
  studentName: string;
  date: string;
  batchName: string;
  language: Language;
}

export function generateAbsenteeWhatsAppUrl({
  parentPhone,
  studentName,
  date,
  batchName,
  language,
}: AbsenteeNotificationProps): string {
  // Clean phone number (add 91 if not present, strip symbols)
  let cleanPhone = parentPhone.replace(/\D/g, '');
  if (cleanPhone.length === 10) {
    cleanPhone = '91' + cleanPhone;
  }

  let text = '';
  if (language === 'gu') {
    text = `નમસ્તે વાલીશ્રી,\n\nજ્યુપિટર ક્લાસીસ (પાદરા) તરફથી નમ્ર સૂચના:\nઆપનો પુત્ર/પુત્રી *${studentName}* આજે તારીખ *${date}* ના રોજ *${batchName}* માં ગેરહાજર રહેલ છે.\n\nજો કોઈ કારણ હોય તો કૃપા કરીને ક્લાસ પર જાણ કરવા વિનંતી.\n- જ્યુપિટર ક્લાસીસ, પાદરા`;
  } else if (language === 'hi') {
    text = `नमस्ते अभिभावक,\n\nजुपिटर क्लासेस (पादरा) से सादर सूचना:\nआपका बच्चा *${studentName}* आज दिनांक *${date}* को *${batchName}* की क्लास में अनुपस्थित रहा है।\n\nकृपया अनुपस्थिति का कारण संस्थान को सूचित करें।\n- जुपिटर क्लासेस, पादरा`;
  } else {
    text = `Dear Parent,\n\nGreetings from *Jupiter Classes (Padra)*.\nThis is to inform you that your child *${studentName}* was marked ABSENT today (${date}) in *${batchName}*.\n\nPlease let us know if there is any concern.\n- Jupiter Classes, Padra`;
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

interface FeeReminderProps {
  parentPhone: string;
  studentName: string;
  month: string;
  amountDue: number;
  dueDate: string;
  language: Language;
}

export function generateFeeReminderWhatsAppUrl({
  parentPhone,
  studentName,
  month,
  amountDue,
  dueDate,
  language,
}: FeeReminderProps): string {
  let cleanPhone = parentPhone.replace(/\D/g, '');
  if (cleanPhone.length === 10) {
    cleanPhone = '91' + cleanPhone;
  }

  let text = '';
  if (language === 'gu') {
    text = `માનનીય વાલીશ્રી,\n\nજ્યુપિટર ક્લાસીસ (પાદરા) તરફથી નમ્ર યાદ અપાવવા માટે:\n*${studentName}* ની *${month}* મહિનાની ટ્યુશન ફી રકમ *₹${amountDue.toLocaleString('en-IN')}* ભરવાની છેલ્લી તારીખ *${dueDate}* છે.\n\nઆપ રોકડ અથવા UPI દ્વારા ક્લાસ પર જમા કરાવી શકો છો.\n- જ્યુપિટર ક્લાસીસ, પાદરા`;
  } else if (language === 'hi') {
    text = `आदरणीय अभिभावक,\n\nजुपिटर क्लासेस (पादरा) की ओर से विनम्र सूचना:\n*${studentName}* की *${month}* माह की ट्यूशन फीस राशि *₹${amountDue.toLocaleString('en-IN')}* देय है। नियत तिथि: *${dueDate}*.\n\nकृपया समय पर भुगतान सुनिश्चित करें।\n- जुपिटर क्लासेस, पादरा`;
  } else {
    text = `Dear Parent,\n\nGentle fee reminder from *Jupiter Classes (Padra)*:\nTuition fee of *₹${amountDue.toLocaleString('en-IN')}* for *${studentName}* (${month}) is due by *${dueDate}*.\n\nYou can pay at the Padra office or via UPI.\n- Jupiter Classes, Padra`;
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

