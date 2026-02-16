package work.arsnotria.taskflow;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonProperty;

@JsonAutoDetect(getterVisibility = JsonAutoDetect.Visibility.NONE, isGetterVisibility = JsonAutoDetect.Visibility.NONE)
public class RootNode extends NodeBase {
	
	@JsonProperty("childs")
	private List<NodeBase> childs;

	public RootNode() {
		this.childs = new ArrayList<>();
	}
	
	@Override
	public boolean isLeaf() {
		return childs.size() == 0;
	}

	@Override
	public boolean isRoot() {
		return true;
	}

	@Override
	public boolean addChild(NodeBase n) {
		n.setParent(this);
		return 	childs.add(n);
	}

	@Override
	public List<NodeBase> getChilds() {
		return childs;
	}

	@Override
	public boolean setParent(NodeBase n) {
		return false;
	}

	@Override
	public NodeBase getParent() {
		return null;
	}
	
	@Override
	public String getTitle() {
		return "Root";
	}
	
	public void printTree() {
		System.out.println(getTitle());
		childs.forEach(t -> printChild(1, t));
	}
	
	private void printChild(int nest, NodeBase n) {
		if(n.isLeaf()) {
			for(int i = 0;i<nest;i++) {
				System.out.print("-");
			}
			System.out.println(n.getTitle());
		}else if(n instanceof Node node) {
			for(int i = 0;i<nest;i++) {
				System.out.print("-");
			}
			System.out.println(node.getTitle());
			node.getChilds().forEach(t -> printChild(nest + 1, t));
		}
	}

	@Override
	public boolean setTitle(String title) {
		return false;
	}
	
	private List<NodeBase> getAllNodes(List<NodeBase> temp, NodeBase node) {
		temp.add(node);
		if(node.isLeaf()) {
			return temp;
		}
		node.getChilds().stream().forEach(t -> getAllNodes(temp, t));
		return temp;
	}
	
	public List<NodeBase> getAllNodes() {
		return getAllNodes(new ArrayList<NodeBase>(), this);
	}
	
	public Stream<NodeBase> stream() {
		return getAllNodes(new ArrayList<NodeBase>(), this).stream();
		
	}
	
	private void reconnect(NodeBase node) {
		if(node.isLeaf())
			return;
		node.getChilds().forEach(t -> {
			t.setParent(node);
			reconnect(t);
		});
	}
	
	public void reconnect() {
		reconnect(this);
	}



}