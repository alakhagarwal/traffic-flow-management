def generate_context(vehicle_count, green_time, emergency):

    if emergency:

        return (
            "🚑 Emergency vehicle detected. "
            "The system has activated the green corridor protocol. "
            "All other traffic signals are temporarily turned red to "
            "allow the emergency vehicle to pass safely."
        )

    else:

        if vehicle_count < 5:
            density = "very low"

        elif vehicle_count < 15:
            density = "moderate"

        elif vehicle_count < 30:
            density = "high"

        else:
            density = "very high"

        return (
            f"The AI system detected approximately {vehicle_count} vehicles "
            f"at the intersection, indicating {density} traffic density. "
            f"The traffic signal has been set to green for {green_time} seconds "
            f"to optimize traffic flow and reduce congestion."
        )