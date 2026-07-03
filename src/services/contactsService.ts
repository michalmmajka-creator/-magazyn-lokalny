import { collection, getDocs, setDoc, doc } from "firebase/firestore"

import { db } from "../firebase"

import type { Contact } from "../types/Contact"

const contactsCollection = collection(db, "contacts")

export async function loadContactsFromFirebase(): Promise<Contact[]> {

  const snapshot = await getDocs(contactsCollection)

  return snapshot.docs.map((document) => ({

    id: document.id,

    ...(document.data() as Omit<Contact, "id">),

  }))

}

export async function saveContactToFirebase(contact: Contact) {

  await setDoc(doc(db, "contacts", contact.id), {

    name: contact.name,

  })

}