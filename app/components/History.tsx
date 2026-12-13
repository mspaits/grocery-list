'use client';
import Navbar from '@/app/components/Navbar';
import ToBuyList from '@/app/components/ToBuyList';
import ManageHistory from '@/app/components/ManageHistory';
import IntroStatement from '@/app/components/IntroStatement';
import { type groceryObject } from '@/app/components/TypeDefinitions';
import { useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { checkDB, deleteFromDB, setActiveStateDB } from '@/app/components/TursoAuth';
import { Groceries } from 'lucide-react';

export default function History({ initialList }: { initialList: groceryObject[] }) {
	const router = useRouter();
	const [historyList, setHistoryList] = useState<groceryObject[]>(initialList);

	// Keeping track of which checkboxes are checked
	async function saveCheckState(e: ChangeEvent<HTMLInputElement>) {
		const name = Number(e.target.id);
		const isChecked = e.target.checked;
		const updatedList = historyList.map((item) => {
			if (item.id === name) {
				return {
					...item,
					isChecked: isChecked,
				};
			}

			return item;
		});

		setHistoryList(updatedList);
		await checkDB(name, isChecked);
	}

	// *** PLACEHOLDER FOR: Need functon to set checked items active status to active (which will move them to active list)
	async function moveToActive() {
		const keepList = historyList.filter((grocery) => !grocery.isChecked);
		setHistoryList(keepList);

		const moveList = historyList.filter((grocery) => grocery.isChecked);

		// Moves checked items back to the shopping list (active = 1) and unchecks them, in one DB query.
		await setActiveStateDB(
			moveList.map((grocery) => grocery.id),
			1,
		);
		router.push('/main-list');
	}

	// Function to delete checked items from list
	async function deleteChecks() {
		const keepList = historyList.filter((grocery) => !grocery.isChecked);
		setHistoryList(keepList);

		const deleteList = historyList.filter((grocery) => grocery.isChecked);

		await deleteFromDB(deleteList);
	}

	return (
		<>
			<Navbar pageTitle={'Purchase History'} bgColor={''} icon={Groceries}></Navbar>
			<ToBuyList listToRender={historyList} saveChecks={saveCheckState}></ToBuyList>
			<ManageHistory removeChecks={deleteChecks} setActive={moveToActive}></ManageHistory>
			<IntroStatement sponsor={"Carl's Jr."}></IntroStatement>
		</>
	);
}
