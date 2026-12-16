// See nav-tree-overview.js for the structure of this file.

window.navTree = window.navTree ?? {};

window.navTree.Values = {
	_url: "/values",
	_nav: "Values",
	_tab: "Values",
	_max: "Values",
	_min: "Values",
	Text: {
		_url: "/text",
		_nav: "Text",
		_tab: "Text Values",
		_max: "Text",
		_min: "Text",
		Raw_String: [
			{
				_url: "/rawstring",
				_nav: "Raw String",
				_tab: "Raw Strings",
				_max: "Raw String",
				_min: "Raw"
			},
			["Definition", "def"],
			["Syntax", "syntax"],
			["Usage", "usage"]
		],
		String: [
			{
				_url: "/string",
				_nav: "String",
				_tab: "Strings",
				_max: "String",
				_min: "Str"
			},
			["Definition", "def"],
			["Syntax Inline", "inline"],
			["Syntax Multiline", "multiline"],
			["Usage", "usage"]
		],
		Char: [
			{
				_url: "/char",
				_nav: "Char",
				_tab: "Chars",
				_max: "Char",
				_min: "Char"
			},
			["Definition", "def"],
			["Syntax", "syntax"],
			["Usage", "usage"]
		]
	},
	Boolean: [
		{
			_url: "/bool",
			_nav: "Boolean",
			_tab: "Booleans",
			_max: "Boolean",
			_min: "Bool"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Visualization", "visualization"],
		["Usage", "usage"]
	],
	Number: [
		{
			_url: "/number",
			_nav: "Number",
			_tab: "Numbers",
			_max: "Number",
			_min: "Num"
		},
		["Definition", "def"],
		["Integral Part", "int"],
		["Decimal Part", "decimal"],
		["Scientific Notation", "sci"],
		["Percentage Notation", "percent"],
		["Static Number", "static"]
	],
	Date: [
		{
			_url: "/date",
			_nav: "Date",
			_tab: "Dates",
			_max: "Date",
			_min: "Date"
		},
		["Definition", "def"],
		["Year / Unix", "year-unix"],
		["Week", "week"],
		["Month", "month"],
		["Time", "time"],
		["Offset", "offset"],
		["Time Zone", "time-zone"]
	],
	Monetary: [
		{
			_url: "/monetary",
			_nav: "Monetary",
			_tab: "Monetary Values",
			_max: "Monetary Value",
			_min: "Monetary"
		},
		["Definition", "def"],
		["Declaration", "declaration"],
		["Currency", "currency"],
		["Amount", "amount"],
		["Usage", "usage"],
		["Notice", "notice"]
	],
	Color: {
		_url: "/color",
		_nav: "Color",
		_tab: "Colors",
		_max: "Color",
		_min: "Color",
		Spaces: {
			_url: "/color/spaces",
			_nav: "Spaces",
			_tab: "Color Spaces",
			_max: "Color Spaces",
			_min: "Spaces",
			SRGB: [
				{
					_url: "/color/srgb",
					_nav: "SRGB",
					_tab: "SRGB Colors",
					_max: "SRGB Color",
					_min: "SRGB"
				},
				["Definition", "def"],
				["Syntax", "syntax"],
				["Usage", "usage"]
			],
			Profiles: [
				{
					_url: "/color/profiled",
					_nav: "Profiled",
					_tab: "Profiled Colors",
					_max: "Profiled Color",
					_min: "Profiled"
				},
				["Definition", "def"],
				["Syntax", "syntax"],
				["Codes", "codes"],
				["Codes Primary", "primary"],
				["Codes Secondary", "secondary"],
				["Codes Custom", "custom"],
				["Terminators", "terminators"],
				["Usage", "usage"]
			]
		},
		Precisions: {
			_url: "/color/precisions",
			_nav: "Precisions",
			_tab: "Color Precisions",
			_max: "Color Precision Levels",
			_min: "Precisions",
			Bit_8: [
				{
					_url: "/color/8bit",
					_nav: "8 Bit",
					_tab: "8 Bit Colors",
					_max: "8 Bit Color",
					_min: "8 Bit"
				},
				["Definition", "def"],
				["Syntax", "syntax"],
				["Termination", "termination"],
				["Channel Skipping", "skip"]
			],
			Bit_10: [
				{
					_url: "/color/10bit",
					_nav: "10 Bit",
					_tab: "10 Bit Colors",
					_max: "10 Bit Color",
					_min: "10 Bit"
				},
				["Definition", "def"],
				["Syntax", "syntax"],
				["Termination", "termination"],
				["Channel Skipping", "skip"]
			],
			Bit_12: [
				{
					_url: "/color/12bit",
					_nav: "12 Bit",
					_tab: "12 Bit Colors",
					_max: "12 Bit Color",
					_min: "16 Bit"
				},
				["Definition", "def"],
				["Syntax", "syntax"],
				["Termination", "termination"],
				["Channel Skipping", "skip"]
			],
			Bit_16: [
				{
					_url: "/color/16bit",
					_nav: "16 Bit",
					_tab: "16 Bit Colors",
					_max: "16 Bit Color",
					_min: "16 Bit"
				},
				["Definition", "def"],
				["Syntax", "syntax"],
				["Termination", "termination"],
				["Channel Skipping", "skip"]
			],
			Float: [
				{
					_url: "/color/float",
					_nav: "Infinite (Float)",
					_tab: "Float. Point Colors",
					_max: "Float. Point Color",
					_min: "Float"
				},
				["Definition", "def"],
				["Syntax", "syntax"],
				["Justification", "why"],
				["Channel Skipping", "skip"]
			]
		}
	},
	Binary: [
		{
			_url: "/binary",
			_nav: "Binary",
			_tab: "Binary Values",
			_max: "Binary",
			_min: "Binary"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Usage", "usage"]
	],
	Special: [
		{
			_url: "/special",
			_nav: "Special",
			_tab: "Special Values",
			_max: "Special Values",
			_min: "Special"
		},
		["Definition", "def"],
		["Syntax", "syntax"],
		["Usage", "usage"]
	]
};