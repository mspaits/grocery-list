import { ArrowLeft, Trash } from 'lucide-react';

export default function ManageHistory({
	setActive,
	removeChecks,
}: {
	setActive: () => Promise<void>;
	removeChecks: () => Promise<void>;
}) {
	return (
		// Passing in handleSubmit prop to trigger addItem function on form submission

		<div className="sticky bottom-0 mb-3 flex w-full max-w-3xl min-w-0 flex-col self-center px-4">
			<div className="rounded-xl border border-zinc-300 bg-lime-500 px-2 py-4">
				<div className="flex w-full flex-row justify-between gap-5">
					<button
						type="button"
						onClick={setActive}
						className="flex w-full flex-row items-center justify-center gap-1 rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white shadow-lg transition-all duration-150 ease-in-out hover:bg-amber-700 hover:shadow-md hover:shadow-black/25 active:scale-95 active:bg-amber-700"
					>
						<ArrowLeft size={18}></ArrowLeft>
						Back on List
					</button>

					<button
						type="button"
						onClick={removeChecks}
						className="flex w-full flex-row items-center justify-center gap-1 rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white shadow-lg transition-all duration-150 ease-in-out hover:bg-amber-700 hover:shadow-md hover:shadow-black/25 active:scale-95 active:bg-amber-700"
					>
						<Trash size={18}></Trash>
						Delete Items
					</button>
				</div>
			</div>
		</div>
	);
}
