import * as Contacts from "expo-contacts";
import {
  PhoneNumberUtil,
  PhoneNumberFormat as PNF,
} from "google-libphonenumber";
import { ClientFormData } from "../types";

const {
  Fields: {
    PhoneNumbers,
    Addresses,
    Name,
    Emails,
    ID,
    FirstName,
    LastName,
    MiddleName,
    Note,
  },
} = Contacts;
const phoneUtil = PhoneNumberUtil.getInstance();

export function getPhoneNumbers(phone: string) {
  if (!phone) return [];
  const number = phoneUtil.parse(phone, "SN");
  const nn = number.getNationalNumberOrDefault();
  const cc = number.getCountryCodeOrDefault();
  return [
    {
      number: phoneUtil.format(number, PNF.INTERNATIONAL),
      digits: (nn || "").toString(),
      label: "mobile",
      countryCode: (cc || "").toString(),
      isPrimary: false,
    },
  ];
}

export function getNewContact(item: ClientFormData) {
  const contact = {
    [FirstName]: item.prenom_client,
    [LastName]: item.nom_client,
    [MiddleName]: "",
    [Note]: "Easy market contact",
    [PhoneNumbers]: getPhoneNumbers(
      item.telphone_client || item.telephone || ""
    ),
    [Emails]: getEmails(item.email_client),
    [Addresses]: getAd(item.adresse),
  } as Contacts.Contact;
  return contact;
}

export function getEmails(email?: string) {
  if (!email) return [];
  return [
    {
      email: email,
      label: "mobile",
      isPrimary: true,
    },
  ];
}

function getAd(ad?: string) {
  if (!ad) return [];
  return [{ label: "mobile", street: ad } as Contacts.Address];
}
