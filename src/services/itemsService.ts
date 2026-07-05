import { collection, deleteDoc, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore'

import { db } from '../firebase'

import { defaultItems } from '../data/items'

import type { Item } from '../types/Item'

const ORG_ID = 'ro-swieta-katarzyna'

const itemsCollection = collection(db, 'organizations', ORG_ID, 'items')

export function subscribeItems(callback: (items: Item[]) => void) {

  return onSnapshot(itemsCollection, async (snapshot) => {

    if (snapshot.empty) {

      const batch = writeBatch(db)

      defaultItems.forEach((item) => {

        batch.set(doc(itemsCollection, item.id), item)

      })

      await batch.commit()

      callback(defaultItems)

      return

    }

    callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Item)))

  })

}

export function saveItemToFirebase(item: Item) {

  return setDoc(doc(itemsCollection, item.id), {

    name: item.name,

    quantity: item.quantity,

    unit: item.unit,

  })

}

export function deleteItemFromFirebase(id: string) {

  return deleteDoc(doc(itemsCollection, id))

}