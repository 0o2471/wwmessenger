# load_env.fish – load .env into the fish environment
# ----------------------------------------------------
# This script reads each non‑comment line, splits on the first “=”
# and exports the variable with proper quoting so the ampersand
# (`&`) is kept as part of the value instead of being interpreted
# as background‑job control.

for line in (cat .env | grep -v '^#')
    # Split only on the first “=”
    set -l kv (string split -m1 = $line)
    set -l key $kv[1]
    set -l raw $kv[2]

    # Strip surrounding double‑quotes if they exist
    if string match -r '^".*"$' $raw
        set raw (string replace -r '^"(.*)"$' '$1' $raw)
    end

    # Export the variable (‑x makes it visible to child processes)
    set -x $key $raw
end