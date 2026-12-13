// App instructions styled like a Nutrition Facts label. Shown on the login page.

const steps = [
	{
		label: 'Log In',
		text: 'Any username works (case-sensitive; no email or password). New usernames start with an empty list. Anyone with your username can see your list.',
	},
	{
		label: 'Add Items',
		text: 'Enter the item name (required), plus quantity, store and section. Pick from the suggestions or type your own.',
	},
	{
		label: 'Shopping List',
		text: 'Check items off as you shop. Items are grouped by store and sorted by section.',
	},
	{
		label: 'Finish Shopping',
		text: 'Moves checked items to History. Unchecked items stay on your list.',
	},
	{
		label: 'History',
		text: 'Check items and tap Back on List to re-add them, or Delete Items to remove them permanently (no undo).',
	},
	{
		label: 'Menu',
		text: 'On a phone, use the ☰ menu to switch between pages.',
	},
];

const tips = [
	'Share your username with a shopping buddy to share one list. Refresh to see their changes.',
];

export default function InstructionsLabel() {
	return (
		<div className="mx-auto mt-8 w-full max-w-sm px-4">
			<div className="border-2 border-black bg-white p-2 font-sans text-black">
				{/* Header */}
				<h2 className="text-4xl leading-none font-black tracking-tight">Usage Facts</h2>
				<div className="border-b border-black py-1 text-sm">
					<p>Servings per list: unlimited</p>
					<p className="flex justify-between font-bold">
						<span>Serving size</span>
						<span>1 username</span>
					</p>
				</div>

				{/* Thick bar, then "Calories" row */}
				<div className="border-t-[10px] border-black pt-1">
					<p className="text-xs font-bold">Amount per visit</p>
					<p className="flex items-end justify-between leading-none">
						<span className="text-3xl font-black">Calories</span>
						<span className="text-4xl font-black">0</span>
					</p>
				</div>

				{/* Medium bar, then the instruction rows */}
				<div className="mt-1 border-t-[5px] border-black">
					<p className="border-b border-black py-0.5 text-right text-xs font-bold">
						% Daily Value*
					</p>

					{steps.map((step) => (
						<div
							key={step.label}
							className="flex justify-between gap-3 border-b border-black py-1 text-sm"
						>
							<p>
								<span className="font-bold">{step.label}</span> {step.text}
							</p>
							<span className="font-bold">100%</span>
						</div>
					))}

					{/* Tips are indented like the "Saturated Fat" sub-rows on a real label */}
					<p className="py-1 text-sm font-bold">Tips</p>
					{tips.map((tip) => (
						<div
							key={tip}
							className="flex justify-between gap-3 border-b border-black py-1 pl-4 text-sm"
						>
							<p>{tip}</p>
							<span className="font-bold">100%</span>
						</div>
					))}
				</div>

				{/* Thick bar, then footnote */}
				<div className="mt-1 border-t-[10px] border-black pt-1 text-xs">
					<p>
						* Please submit any feature requests or bug reports to{' '}
						<a href="mailto:mspaitsdev@gmail.com" className="underline">
							mspaitsdev@gmail.com
						</a>
						.
					</p>
				</div>
			</div>
		</div>
	);
}
