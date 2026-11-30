import { useState } from "react";
import "./FloppyDesk.css";

export default function FloppyDesk({
  disks,
  mountedId,
  driveBusy,
  writeProtected,
  highlightNotch,
  onInsert,
  onEject,
  onToggleWriteProtect,
}) {
  const [dragOver, setDragOver] = useState(false);

  const mountedDisk = disks.find((d) => d.id === mountedId) || null;

  function handleDragStart(e, diskId) {
    e.dataTransfer.setData("text/plain", diskId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (!dragOver) setDragOver(true);
  }

  function handleDragLeave() {
    setDragOver(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const diskId = e.dataTransfer.getData("text/plain");
    if (diskId) {
      onInsert(diskId);
    }
  }

  return (
    <section className="hardware-deck" aria-label="Floppy Drive and Disks">
      <div
        className={`drive-bay ${dragOver ? "drag-over" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="drive-left">
          <div className="drive-led-wrap" aria-hidden="true">
            <span
              className={`drive-led ${driveBusy ? "busy" : mountedDisk ? "mounted" : ""}`}
            />
            <span className="drive-led-label">BUSY</span>
          </div>

          <div className="drive-slot-wrap">
            <div className={`drive-slot ${mountedDisk ? "has-disk" : ""}`}>
              <span className="drive-slot-lip" />
            </div>
            <div className="drive-readout">
              <span>
                DRIVE A:\{" "}
                <strong>
                  {mountedDisk ? mountedDisk.label : "EMPTY — DROP OR TAP A DISK"}
                </strong>
              </span>
              <span>
                {mountedDisk
                  ? mountedDisk.id === "archive" && writeProtected
                    ? "WRITE-PROTECTED"
                    : "READ / WRITE"
                  : "1.44 MB HD"}
              </span>
            </div>
          </div>
        </div>

        <div className="drive-controls">
          <button
            type="button"
            className="eject-btn"
            onClick={onEject}
            disabled={!mountedDisk}
            aria-label="Eject current floppy disk"
          >
            [⏏ EJECT]
          </button>
        </div>
      </div>

      <div className="disk-tray" role="list" aria-label="Available 3.5 inch floppy disks">
        {disks.map((disk) => {
          const isMounted = disk.id === mountedId;
          const isArchive = disk.id === "archive";
          const needsPulse = isArchive && highlightNotch && writeProtected;

          return (
            <div
              key={disk.id}
              role="listitem"
              draggable
              onDragStart={(e) => handleDragStart(e, disk.id)}
              data-theme={disk.theme}
              className={`floppy-card ${isMounted ? "inserted" : ""} ${
                needsPulse ? "pulse-notch" : ""
              }`}
            >
              <div className="floppy-top-bar">
                <div className="floppy-shutter" aria-hidden="true" />
                <span className="floppy-key-badge">KEY {disk.shortcut}</span>
              </div>

              <button
                type="button"
                className="floppy-insert-btn"
                onClick={() => onInsert(disk.id)}
                aria-pressed={isMounted}
                aria-label={`${
                  isMounted ? "Currently inserted: " : "Insert "
                }${disk.label} (${disk.subtitle})`}
              >
                <span className="floppy-label-head">
                  <span>{disk.serial}</span>
                  <span>{isMounted ? "IN DRIVE A:" : "TAP / DRAG"}</span>
                </span>
                <span className="floppy-name">{disk.label}</span>
                <span className="floppy-sub">{disk.subtitle}</span>
                <span className="floppy-status-line">
                  <span>{disk.badge}</span>
                  <span>{isMounted ? "[MOUNTED]" : "[INSERT]"}</span>
                </span>
              </button>

              <div className="floppy-footer">
                <span className="floppy-capacity">3.5&quot; 1.44MB</span>
                {isArchive ? (
                  <button
                    type="button"
                    className={`notch-btn ${writeProtected ? "locked" : "writable"}`}
                    onClick={onToggleWriteProtect}
                    aria-pressed={!writeProtected}
                    aria-label={
                      writeProtected
                        ? "Write-protect tab is locked. Click to unlock disk."
                        : "Write-protect tab is unlocked (writable). Click to lock disk."
                    }
                  >
                    <span className="notch-switch" aria-hidden="true" />
                    <span>{writeProtected ? "TAB: LOCKED" : "TAB: WRITABLE"}</span>
                  </button>
                ) : (
                  <span className="floppy-capacity">
                    {disk.id === "url" ? "MAGNETIC" : "READ-ONLY"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
