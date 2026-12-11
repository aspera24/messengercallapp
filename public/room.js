
(() => {

    async function loadGeneratedRooms() {
        try {
            const response = await fetch('/rooms');

            if (!response.ok) {
                throw new Error(`Rooms API error: ${response.status}`);
            }

            const result = await response.json();

            console.log("Rooms response:", result);

            const container = document.getElementById('roomListContainer');

            if (!container) {
                console.error("roomListContainer not found!");
                return;
            }

            container.innerHTML = '';

            if (result.success && result.data?.length > 0) {

                result.data.forEach(room => {

                    const roomDiv = document.createElement('div');
                    roomDiv.className = 'room-card';

                    roomDiv.innerHTML = `
                        <div class="room-info">
                            <strong>Room Token:</strong> ${room.room_token}<br>
                            <strong>Status:</strong> ${room.status}<br>
                            <strong>See who joined:</strong> ${room.participant_count}
                        </div>

                        <button class="btn-view-participants"
                            onclick="viewParticipants('${room.room_token}')">
                            <i class="fas fa-eye"></i>
                        </button>
                    `;

                    container.appendChild(roomDiv);

                });

            } else {
                container.innerHTML = '<p>No rooms generated yet.</p>';
            }

        } catch (error) {
            console.error('Error fetching rooms:', error);

            const container = document.getElementById('roomListContainer');

            if (container) {
                container.innerHTML = '<p>Error loading rooms.</p>';
            }
        }
    }


    async function viewParticipants(roomToken) {

        try {

            console.log("Fetching participants for:", roomToken);

            const response = await fetch(
                `/rooms/${encodeURIComponent(roomToken)}/participants`
            );

            if (!response.ok) {
                throw new Error(`Participants API error: ${response.status}`);
            }

            const result = await response.json();

            console.log("Participants response:", result);

            const pContainer = document.getElementById('participantsContainer');
            const pList = document.getElementById('participantsList');
            const selectedRoom = document.getElementById('selectedRoomToken');

            if (!pContainer || !pList || !selectedRoom) {
                console.error("Participants HTML elements missing!");
                return;
            }

            selectedRoom.textContent = roomToken;
            pList.innerHTML = '';

            if (result.success && result.data?.length > 0) {

                result.data.forEach(p => {

                    const li = document.createElement('li');

                    const status = p.left_at
                        ? `(Left at: ${p.left_at})`
                        : '(Currently in call)';

                    li.innerHTML = `
                        <strong>${p.firstname} ${p.lastname}</strong>
                        (@${p.username}) -
                        Joined: ${p.joined_at} ${status}
                    `;

                    pList.appendChild(li);

                });

            } else {

                pList.innerHTML = `
                    <li>No participants joined this room yet.</li>
                `;

            }

            pContainer.style.display = 'block';
            pContainer.classList.add('show');

        } catch (error) {

            console.error('Error fetching participants:', error);

        }
    }


    function closeParticipants() {
        const pContainer = document.getElementById('participantsContainer');

        pContainer.classList.remove('show');
        pContainer.style.display = 'none';
    }


    function initializeParticipants() {

        const closeBtn = document.getElementById('closeParticipants');

        if (closeBtn) {
            closeBtn.addEventListener('click', closeParticipants);
        }

        // Close when clicking outside
        document.addEventListener('click', (e) => {

            const pContainer = document.getElementById('participantsContainer');

            if (!pContainer || !pContainer.classList.contains('show')) {
                return;
            }

            if (pContainer.contains(e.target)) {
                return;
            }

            if (e.target.closest('.btn-view-participants')) {
                return;
            }

            closeParticipants();

        });

        // Close using Escape
        document.addEventListener('keydown', (e) => {

            if (e.key === 'Escape') {
                closeParticipants();
            }

        });

        loadGeneratedRooms();

    }


    socket.on("rooms-updated", () => {

        console.log("Realtime: Rooms updated");

        loadGeneratedRooms();

    });


    window.loadGeneratedRooms = loadGeneratedRooms;
    window.viewParticipants = viewParticipants;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeParticipants);
    } else {
        initializeParticipants();
    }

})();
