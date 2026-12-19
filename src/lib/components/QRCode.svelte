<script lang="ts">
	import QRCode from 'qrcode';
	import { browser } from '$app/env';
	import { toasts } from '$lib/stores/toast';
	import { get } from '$lib/translations';

	/** The URL to encode, and the name the QR code is for (its alt text). */
	let { url, name }: { url: string; name: string } = $props();
	const i18n = get();

	let qrCodeDataUrl: string | undefined = $state();
	let hasError = $state(false);

	// Generate the QR code when the URL changes (effects run only in the browser)
	$effect(() => {
		if (!url) return;
		QRCode.toDataURL(url, {
			errorCorrectionLevel: 'H',
			margin: 2,
			color: {
				dark: '#000000',
				light: '#ffffff'
			}
		})
			.then((dataUrl: string) => {
				qrCodeDataUrl = dataUrl;
				hasError = false;
			})
			.catch(() => {
				hasError = true;
				qrCodeDataUrl = undefined;
			});
	});

	// Function to download the QR code as a PNG file
	function downloadQRCode() {
		if (browser && qrCodeDataUrl) {
			const link = document.createElement('a');
			link.href = qrCodeDataUrl; // Data URL for the QR code
			link.download = 'qrcode.png'; // Set the file name
			document.body.appendChild(link);
			link.click(); // Programmatically click the link to trigger the download
			document.body.removeChild(link); // Clean up
			toasts.show(
				i18n.t('content.qr-downloaded') || 'QR code downloaded successfully!',
				'success'
			);
		}
	}
</script>

<div class="flex flex-col items-center gap-4">
	{#if hasError}
		<div class="alert alert-error">
			<span>{i18n.t('content.qr-error')}</span>
		</div>
	{:else if qrCodeDataUrl}
		<div
			class="rounded-lg overflow-hidden border-2 border-neutral-300 dark:border-neutral-600"
		>
			<img
				src={qrCodeDataUrl}
				alt={i18n.t('content.qr-code', { name })}
				class="w-48 h-48 bg-white"
			/>
		</div>
		<p class="text-xs text-base-content/50 break-all max-w-48 text-center">
			{url}
		</p>
		<button
			type="button"
			class="btn btn-primary gap-2"
			onclick={downloadQRCode}
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				fill="none"
				viewBox="0 0 24 24"
				stroke-width="2"
				stroke="currentColor"
				class="w-5 h-5"
				aria-hidden="true"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
				></path>
			</svg>
			{i18n.t('content.download')}
		</button>
	{:else}
		<p>{i18n.t('content.qr-generating')}</p>
	{/if}
</div>
