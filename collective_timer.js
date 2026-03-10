// Module 13: Collective Timer (Synchronization)
// Based on real-time participant count

const COLLECTIVE_TIMER_LOGIC = {
    base_time: "2026-07-15T00:00:00Z", // Target date
    drift_factor: 0.001, // 0.001 second acceleration for each 100 participants
    
    calculate_drift: (participant_count) => {
        /**
         * For every 100 participants, the timer accelerates. 
         * This creates a sense of collective impact on the 'Arrival'.
         */
        const drift_seconds = Math.floor(participant_count / 100) * 1.5;
        return drift_seconds;
    },
    
    update_timer_visuals: (drift_seconds, amplitude) => {
        /**
         * As drift increases, the glitch amplitude on the landing page 
         * also increases, making the site pulse faster.
         */
        const glitch_intensity = Math.min(1.0, drift_seconds / 3600); // Max 1 hour drift
        return {
            frequency: 1.0 + glitch_intensity * 10,
            distortion: 0.01 + glitch_intensity * 0.2
        };
    }
};

export default COLLECTIVE_TIMER_LOGIC;
