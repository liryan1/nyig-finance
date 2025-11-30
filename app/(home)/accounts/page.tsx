
import { AccountsTable } from "@/components/accounts/AccountsTable";

import { AddAccountSheet } from "@/components/accounts/add-account-sheet";

import { PageDiv } from "@/components/layout/PageDiv";



function AccountsPage() {

  return (

    <PageDiv>

      <div className="flex justify-between items-center mb-4">

        <h1 className="text-2xl font-bold">Accounts</h1>

        <AddAccountSheet />

      </div>

      <AccountsTable />

    </PageDiv>

  )

}



export default AccountsPage;
