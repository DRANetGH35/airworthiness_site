// Maintenance item status dropdowns
document.addEventListener('DOMContentLoaded', function () {
    const dropdowns = document.querySelectorAll('select[data-id]');

    dropdowns.forEach(dropdown => {
        const id = dropdown.dataset.id;
        const planeId = dropdown.dataset.planeId;

        // Optional: load current status from server (keeps UI in sync)
        fetch(`/fetch_maintenance_item/${id}`)
            .then(response => response.json())
            .then(data => {
                if (data && data.status) {
                    dropdown.value = data.status;
                }
            })
            .catch(() => {}); // fail silently if endpoint not available

        dropdown.addEventListener('change', function () {
            const selected = this.value;

            if (selected === 'edit') {
                window.location.href = `/plane_data/${planeId}/maintenance_item/${id}`;
                return;
            }

            if (selected === 'delete') {
                if (!confirm('Delete this maintenance item? This cannot be undone.')) {
                    // Reset to previous value (incomplete is the safe default)
                    this.value = 'incomplete';
                    return;
                }
            }

            // Send status change / delete
            const formData = new FormData();
            formData.append('id', id);
            formData.append('selected_value', selected);

            fetch('/change_maintenance_status', {
                method: 'POST',
                body: formData
            })
            .then(() => {
                window.location.reload();
            })
            .catch(err => {
                console.error('Status update failed', err);
                alert('Could not update the item. Please try again.');
                window.location.reload();
            });
        });
    });
});
