export interface LoanLine {

  itemId: string

  quantity: number

}

export interface Loan {

  id: string

  person: string

  event: string

  dueDate: string

  lines: LoanLine[]

  returned: boolean

}