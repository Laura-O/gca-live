export interface CompetitionDateRange {
	from: string;
	till: string;
}

export interface Competition {
	id: string;
	name: string;
	date: CompetitionDateRange;
	city?: string;
	venue?: string;
	venueAddress?: string;
	latitude?: number;
	longitude?: number;
	/** Live results (WCA Live), or undefined when they are elsewhere */
	liveUrl?: string;
}
