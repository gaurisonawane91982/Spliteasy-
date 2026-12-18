
import { useState, useEffect } from "react";
import { apiRequest } from "./api";

function Groups({ user, onGroupSelect }) {
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [members, setMembers] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchGroups() {
    try {
      setLoading(true);
      const data = await apiRequest("/groups");
      setGroups(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGroups();
  }, []);

  async function createGroup(e) {
    e.preventDefault();
    setError("");

    const memberList = [
      user.name,
      ...members.split(",").map((name) => name.trim()).filter(Boolean),
    ];

    const uniqueMembers = [...new Set(
      memberList.map((name) => name.trim())
    )];

    if (!groupName.trim()) {
      setError("Please enter a group name.");
      return;
    }

    if (uniqueMembers.length < 2 || uniqueMembers.length > 6) {
      setError("A group must have 2 to 6 different members, including you.");
      return;
    }

    try {
      const data = await apiRequest("/groups", {
        method: "POST",
        body: JSON.stringify({
          name: groupName.trim(),
          members: uniqueMembers,
        }),
      });

      setGroups([...groups, data.group]);
      setGroupName("");
      setMembers("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteGroup(id) {
    if (!window.confirm("Are you sure you want to delete this group?")) {
      return;
    }

    try {
      await apiRequest(`/groups/${id}`, {
        method: "DELETE",
      });

      setGroups(groups.filter((group) => group._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

    return (
    <main className="groups-page">
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">YOUR WORKSPACE</p>
          <h1>Manage your groups</h1>
          <p className="dashboard-subtitle">
            Keep track of shared expenses and settle up with friends.
          </p>
        </div>
      </div>
      <section className="card">
        <h2>Create a group</h2>
<p className="section-description">
  Start tracking shared expenses with your friends.
</p>

        <form onSubmit={createGroup} className="form">
          <input
            type="text"
            placeholder="Enter group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Friend names separated by commas"
            value={members}
            onChange={(e) => setMembers(e.target.value)}
          />

          <p>You ({user.name}) will automatically be added.</p>

          <button type="submit">Create Group</button>
        </form>

        {error && <p className="error-message">{error}</p>}
      </section>

      <section className="card">
        <div className="groups-title-row">
  <div>
    <h2>Your groups</h2>
    <p className="section-description">
      View and manage all your shared expense groups.
    </p>
  </div>

  <span className="group-count">
    {groups.length} {groups.length === 1 ? "Group" : "Groups"}
  </span>
</div>

        {loading ? (
          <p>Loading groups...</p>
        ) : groups.length === 0 ? (
          <p>No groups yet. Create your first group!</p>
        ) : (
          groups.map((group) => (
            <div className="expense-item" key={group._id}>
              <div>
                <strong>{group.name}</strong>
                <p>{group.members.join(", ")}</p>
              </div>

              <div className="expense-actions">
                <button onClick={() => onGroupSelect(group)}>
                  Open
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteGroup(group._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  );
}

export default Groups;
