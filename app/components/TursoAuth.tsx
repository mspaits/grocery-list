'use server';

import { connect } from '@tursodatabase/serverless';
import { userAddedGrocObj, type groceryObject } from '@/app/components/TypeDefinitions';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const databaseUrl = process.env.TURSO_DATABASE_URL;
const token = process.env.TURSO_AUTH_TOKEN;
if (!databaseUrl) {
	throw new Error('TURSO_DATABASE_URL is not defined');
}
if (!token) {
	throw new Error('TURSO_AUTH_TOKEN is not defined');
}

const conn = connect({
	url: databaseUrl,
	authToken: token,
});

// Functions for grocerylist table
// conn.all / conn.get / conn.run each make ONE round trip to Turso.
// conn.prepare() would add a second one (a "describe" request) before every query.

// Builds "?, ?, ?" with one placeholder per id, for use in "WHERE id IN (...)".
function placeholders(ids: number[]) {
	return ids.map(() => '?').join(', ');
}

export async function fullList(userName: string, activeStatus: number) {
	const selectRows = await conn.all('SELECT * FROM grocerylist WHERE (username, active) = (?, ?)', [
		userName,
		activeStatus,
	]);

	const boolCorrectedRows = selectRows.map((row) => {
		return {
			...row,
			id: Number(row.ID),
			isChecked: row.isChecked === 1,
		};
	});

	const sortedBoolCorrectedRows = boolCorrectedRows
		.sort((a, b) => {
			const sectionA = a.section.toUpperCase();
			const sectionB = b.section.toUpperCase();
			if (sectionA < sectionB) {
				return -1;
			}
			if (sectionA > sectionB) {
				return 1;
			}
			return 0;
		})
		.sort((a, b) => {
			const storeA = a.store.toUpperCase();
			const storeB = b.store.toUpperCase();
			if (storeA < storeB) {
				return -1;
			}
			if (storeA > storeB) {
				return 1;
			}
			return 0;
		});

	return sortedBoolCorrectedRows;
}

export async function addToDB(groceryObject: userAddedGrocObj) {
	const { name, quantity, section, store, isChecked, userName, active } = groceryObject;

	const row = await conn.get(
		'INSERT INTO grocerylist (name, quantity, section, store, ischecked, username, active) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING ID AS id',
		[name, quantity, section, store, isChecked, userName, active],
	);

	console.log(row);

	if (!row) {
		throw new Error('Insert did not return an id');
	}

	return { ...groceryObject, id: Number(row.id) };
}

// Deletes every item in the list with one query.
export async function deleteFromDB(groceryObjects: groceryObject[]) {
	const ids = groceryObjects.map((grocery) => grocery.id);
	// "WHERE id IN ()" with nothing inside is a SQL error, so skip empty lists.
	if (ids.length === 0) return;

	await conn.run(`DELETE FROM grocerylist WHERE id IN (${placeholders(ids)})`, ids);
}

export async function checkDB(checkedItem: number, checkState: boolean) {
	await conn.run('UPDATE grocerylist SET isChecked = ? WHERE id = ?', [
		checkState ? 1 : 0,
		checkedItem,
	]);
}

// Moves items between the shopping list (active = 1) and history (active = 0)
// and unchecks them, all in one query.
export async function setActiveStateDB(ids: number[], active: 0 | 1) {
	if (ids.length === 0) return;

	await conn.run(
		`UPDATE grocerylist SET active = ?, isChecked = 0 WHERE id IN (${placeholders(ids)})`,
		[active, ...ids],
	);
}

// Non-database general use functions.  Bad practice, probably.

// Setting cookie via server action
export async function logIn(formData: FormData) {
	const userName = formData.get('userName');
	if (typeof userName !== 'string' || !userName.trim()) return;

	const cookieStore = await cookies();
	cookieStore.set('userName', userName.trim(), {
		maxAge: 60 * 60 * 24 * 400,
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		path: '/',
	});
	redirect('/main-list');
}

// Logout server action
export async function logOut() {
	const cookieStore = await cookies();
	cookieStore.delete('userName');
	redirect('/');
}

// Checking for username cookie and redirecting to login if not present
export async function getUser() {
	const cookieStore = await cookies();
	const userName: string | undefined = cookieStore.get('userName')?.value;

	if (!userName) {
		redirect('/');
	}

	return userName;
}
