<!-- src/lib/components/LinkButton.svelte -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		href: string;
		external?: boolean;
		variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
		ariaLabel?: string;
		className?: string;
		children: Snippet;
	}

	let {
		href,
		external = false,
		variant = 'primary',
		ariaLabel,
		className = '',
		children
	}: Props = $props();

	const variantClasses = {
		primary: 'btn-primary shadow-soft hover:shadow-card-hover',
		secondary: 'btn-secondary shadow-soft hover:shadow-card-hover',
		outline: 'btn-outline btn-primary',
		ghost: 'btn-ghost hover:bg-base-200'
	};

	const computedClasses = $derived(
		`btn ${variantClasses[variant]} transition-all duration-200 ${className}`
	);
</script>

<a
	role="button"
	class={computedClasses}
	href={href}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener noreferrer' : undefined}
	aria-label={ariaLabel}
>
	{@render children()}
</a>
