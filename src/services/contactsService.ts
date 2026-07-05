import { collection, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore'

import { db } from '../firebase'

import { defaultContacts } from '../data/contacts'

import type { Contact } from '../types/Contact'

const ORG_ID = 'ro-swieta-katarzyna'

const contactsCollection = collection(db, 'organizations', ORG_ID, 'contacts')

export function subscribeContacts(callback: (contacts: Contact[]) => void) {

  return onSnapshot(contactsCollection, async (snapshot) => {

    if (snapshot.empty) {

      const batch = writeBatch(db)

      defaultContacts.forEach((contact) => {

        batch.set(doc(contactsCollection, contact.id), contact)

      })

      await batch.commit()

      callback(defaultContacts)

      return

    }

    callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Contact)))

  })

}

export function saveContactToFirebase(contact: Contact) {

  return setDoc(doc(contactsCollection, contact.id), {

    name: contact.name,

  })

}