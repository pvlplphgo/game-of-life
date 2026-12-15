file="simulation"
echo *.rs | entr sh -c "rustc --target=wasm32-unknown-unknown --crate-type=cdylib $file.rs && wasm2wat $file.wasm -o $file.wat"