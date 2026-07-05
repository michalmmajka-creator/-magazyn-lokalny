import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore'

import { db } from '../firebase'

import type { Loan } from '../types/Loan'

const ORG_ID = 'ro-swieta-katarzyna'

const loansCollection = collection(db, 'organizations', ORG_ID, 'loans')

export function subscribeLoans(callback: (loans: Loan[]) => void) {

  return onSnapshot(loansCollection, (snapshot) => {

    callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Loan)))

  })

}

export function saveLoanToFirebase(loan: Loan) {

  return setDoc(doc(loansCollection, loan.id), loan)

}